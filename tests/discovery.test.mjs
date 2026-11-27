import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { TelegramClient } = require('../artifacts/tests/js/telegram/TelegramClient.js');
const { ChatRepository } = require('../artifacts/tests/js/data/ChatRepository.js');
const { isTelegramLink } = require('../artifacts/tests/js/model/MessagePresentation.js');
function fixture() {
  const sent=[],queue=[],repository=new ChatRepository();
  const client=new TelegramClient({createClient:()=>9,send:(_,raw)=>sent.push(JSON.parse(raw)),receive:()=>queue.shift()||''},repository);
  client.start({apiId:123456,apiHash:'0'.repeat(32),databaseDirectory:'/fixture/db',filesDirectory:'/fixture/files',encryptionKey:'fixture'});
  const push=e=>{queue.push(JSON.stringify({'@client_id':9,...e}));client.drain();};
  push({'@type':'updateAuthorizationState',authorization_state:{'@type':'authorizationStateReady'}});
  return {client,repository,sent,push,last:type=>sent.filter(r=>r['@type']===type).at(-1),reply:(request,event)=>push({...event,'@extra':request['@extra']})};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const chat=id=>({'@type':'chat',id,title:'Fixture bot',type:{'@type':'chatTypePrivate',user_id:id},positions:[],unread_count:0,notification_settings:{mute_for:0}});
test('only exact Telegram hosts route internally; lookalikes remain external',()=>{
 for (const link of ['https://t.me/fixture_bot','https://TELEGRAM.ME/name','http://telegram.dog/name','https://t.me:443/name']) assert.equal(isTelegramLink(link),true);
 for (const link of ['https://t.me.evil.example/name','https://t.me@evil.example','https://evil.example/t.me/name','javascript:alert(1)']) assert.equal(isTelegramLink(link),false);
});
test('public bot discovery uses server search and does not populate the main chat list',async()=>{
 const f=fixture();const pending=f.client.searchChats(' @fixture_bot ');const request=f.last('searchPublicChats');
 assert.equal(request.query,'fixture_bot');assert.equal(request.type_filter,null);
 f.reply(request,{'@type':'chats',chat_ids:[701,701]});await tick();
 f.reply(f.last('getChat'),chat(701));const result=await pending;
 assert.deepEqual(result.map(c=>c.id),['701']);assert.equal(f.repository.getChats().length,0);
 await tick(); const remember=f.client.rememberSearch('701');f.reply(f.last('addRecentlyFoundChat'),{'@type':'ok'});await remember;
 const history=f.client.searchChats('');const recent=f.last('searchRecentlyFoundChats');assert.equal(recent.limit,50);
 f.reply(recent,{'@type':'chats',chat_ids:[701]});assert.equal((await history)[0].id,'701');
 const remove=f.client.removeSearchHistory('701');assert.equal(f.last('removeRecentlyFoundChat').chat_id,701);f.reply(f.last('removeRecentlyFoundChat'),{'@type':'ok'});await remove;
 const clear=f.client.clearSearchHistory();f.reply(f.last('clearRecentlyFoundChats'),{'@type':'ok'});await clear;
 assert.equal(f.sent.some(r=>['deleteChat','deleteMessages','sendMessage'].includes(r['@type'])),false);
});
test('a result resolved immediately before closing cannot populate the next connection',async()=>{
 const f=fixture();const pending=f.client.searchChats('fixture');
 f.reply(f.last('searchPublicChats'),{'@type':'chats',chat_ids:[702]});f.client.close();
 await assert.rejects(pending,/账户连接已变化/);assert.equal(f.last('getChat'),undefined);
});
test('public and bot-start links resolve inside the app without sending or starting bots',async()=>{
 for (const type of ['internalLinkTypePublicChat','internalLinkTypeBotStart']) {
  const f=fixture();const pending=f.client.resolveTelegramLink('https://t.me/fixture_bot?start=example');
  f.reply(f.last('getInternalLinkType'),{'@type':type,chat_username:'fixture_bot',bot_username:'fixture_bot',start_parameter:'example'});await tick();
  assert.equal(f.last('searchPublicChat').username,'fixture_bot');f.reply(f.last('searchPublicChat'),chat(703));
  assert.equal((await pending).chat.id,'703');assert.equal(f.sent.some(r=>['sendMessage','sendBotStartMessage','joinChat','joinChatByInviteLink'].includes(r['@type'])),false);
 }
});
test('unsupported links and server errors fail explicitly and never join chats',async()=>{
 const f=fixture();const pending=f.client.resolveTelegramLink('https://t.me/+fixture');
 f.reply(f.last('getInternalLinkType'),{'@type':'internalLinkTypeChatInvite',invite_link:'https://t.me/+fixture'});
 await assert.rejects(pending,/暂不支持/);
 const search=f.client.searchChats('fixture');f.reply(f.last('searchPublicChats'),{'@type':'error',code:429,message:'FLOOD_WAIT'});
 await assert.rejects(search);assert.equal(f.sent.some(r=>r['@type']==='joinChatByInviteLink'),false);
});
test('message links use the server-resolved chat/message without joining or inventing a main-list entry',async()=>{
 const f=fixture();const pending=f.client.resolveTelegramLink('https://t.me/fixture_channel/7');
 f.reply(f.last('getInternalLinkType'),{'@type':'internalLinkTypeMessage',url:'https://t.me/fixture_channel/7'});await tick();
 f.reply(f.last('getMessageLinkInfo'),{'@type':'messageLinkInfo',chat_id:-100701,message:{'@type':'message',id:7340032,chat_id:-100701,date:1,is_outgoing:false,content:{'@type':'messageText',text:{text:'Synthetic target',entities:[]}}}});await tick();
 f.reply(f.last('getChat'),{...chat(-100701),type:{'@type':'chatTypeSupergroup',is_channel:true}});
 const target=await pending;assert.equal(target.chat.id,'-100701');assert.equal(target.messageId,'7340032');
 assert.equal(f.repository.getMessages('-100701')[0].text,'Synthetic target');assert.equal(f.repository.getChats().length,0);
});
test('public search times out and late responses cannot resurrect the request',async()=>{
 const f=fixture();const realNow=Date.now;
 try {
  const pending=f.client.searchChats('fixture');const failed=assert.rejects(pending,/超时/);const request=f.last('searchPublicChats');
  Date.now=()=>realNow()+31000;f.client.drain();await failed;
  f.reply(request,{'@type':'chats',chat_ids:[706]});await tick();
  assert.equal(f.last('getChat'),undefined);assert.equal(f.repository.getChats().length,0);
 } finally { Date.now=realNow; }
});
test('a bare at sign is not interpreted as a request for recent private results',async()=>{
 const f=fixture();assert.deepEqual(await f.client.searchChats('@'),[]);
 assert.equal(f.last('searchRecentlyFoundChats'),undefined);
});

test('bot search preserves public usernames and bot identity instead of human presence',async()=>{
 const f=fixture();f.push({'@type':'updateUser',user:{'@type':'user',id:707,first_name:'Fixture',last_name:'',status:{'@type':'userStatusOnline'},type:{'@type':'userTypeBot'},usernames:{active_usernames:['fixture_bot']}}});
 const pending=f.client.searchChats('fixture_bot');f.reply(f.last('searchPublicChats'),{'@type':'chats',chat_ids:[707]});await tick();f.reply(f.last('getChat'),chat(707));
 const result=(await pending)[0];assert.equal(result.username,'fixture_bot');assert.equal(result.isBot,true);assert.equal(result.online,false);
});

test('device list reads sessions and preserves 64-bit identifiers', async () => {
  const f = fixture();
  const pending = f.client.deviceSessions();
  const device = {id:'9223372036854775806', is_current:true};
  f.reply(f.last('getActiveSessions'), {'@type':'sessions',sessions:[device]});
  assert.deepEqual(await pending, [device]);
  assert.equal(f.last('confirmQrCodeAuthentication'), undefined);
});

test('only Telegram login QR tokens reach the confirmation request', async () => {
  const f = fixture();
  for (const invalid of ['https://example.invalid', 'tg://login?token=x&redirect=y', 'tg://login?token=', 'tg://login?token=x\n']) {
    await assert.rejects(f.client.authorizeDevice(invalid));
  }
  assert.equal(f.last('confirmQrCodeAuthentication'), undefined);
  const link = 'tg://login?token=synthetic_test';
  const pending = f.client.authorizeDevice(link);
  const request = f.last('confirmQrCodeAuthentication');
  assert.equal(request.link, link);
  f.reply(request, {'@type':'session'});
  await pending;
});

test('partial copy checks saving permission even when forward-as-copy is allowed', async () => {
  const f = fixture();
  for (const allowed of [false, true]) {
    const pending = f.client.maySelectMessage('41', '17');
    f.reply(f.last('getMessageProperties'), {'@type':'messageProperties', can_be_copied:true, can_be_saved:allowed});
    assert.equal(await pending, allowed);
  }
});

test('device removal keeps the full session id and refuses the current device', async () => {
  const f = fixture();
  const id = '9223372036854775806';
  await assert.rejects(f.client.terminateDevice({ id, is_current: true }));
  assert.equal(f.last('terminateSession'), undefined);
  const pending = f.client.terminateDevice({ id, is_current: false });
  const request = f.last('terminateSession');
  assert.equal(request.session_id, id);
  f.reply(request, {'@type':'ok'});
  await pending;
});
