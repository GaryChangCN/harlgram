# Available features

Updated: 2026-11-27. Harlgram is an actively developed native third-party Telegram client for HarmonyOS NEXT. It does not yet have full Telegram Web A parity. See the [roadmap](ROADMAP.en.md), [changelog](../CHANGELOG.en.md), and detailed [Web A parity matrix](TELEGRAM_WEB_PARITY.md).

## Reading the status

Implemented means real protocol behavior and native interactions exist. Device-verified covers only the named actions and hardware. Partial means known gaps remain. Host tests, SDK builds, device launches, and server synchronization are different evidence. Current acceptance prioritizes the single-column phone and the folded wide-fold device, not every format or device.

## Capabilities and evidence

| Area | Available now | Evidence | Limits / Web A gaps |
| --- | --- | --- | --- |
| Authentication | Separate country/calling-code and phone fields, verification code, existing two-step password and email states; registration/resend branches and 30-second errors | Two real accounts, update installs and normal restart retention | Not every registration, delivery channel or recovery case has live coverage |
| Multiple accounts | Nested account manager with avatars, add/switch, isolated credentials/database/download policies; pending logins stay private | Round trips between two accounts and cold-start/avatar retention | Only the active account connects; inactive notifications and full logout/draft/unread isolation need more coverage |
| Chats and contacts | Real chats, avatars, unread/draft previews, history paging, existing contacts, Saved Messages, pin/mute entries | Real navigation, history, drafts and avatars | Public bot/user/group/channel search and account-scoped recent results/clearing added; a physical device found a public bot on the server and opened its chat, retained recent results after restart, and handled both cancel and confirm when clearing history. No message full-text search, cloud folders or complete archive |
| Devices and QR scanning | Settings groups the current device and other sessions. Open a device to see details or sign it out after confirmation. The scanner handles Telegram login codes, links and plain text. | The device list, details and cancellation were tested on hardware. A user confirmed QR login on another device. | Live revocation and camera capture of ordinary URLs and text still need verification. |
| Text and actions | Messaging/send states, reply, edit, forward, permission-aware delete and copy entry | Device/Web checks for text, reply/edit, forwarding to Saved Messages and delete-for-self | Double-tap selection and the native Copy menu were verified on hardware. Clipboard contents were not inspected. Remaining gaps include precise cross-page reply navigation, full read semantics, selection/reactions and permissions remain |
| Message display | Native entities, common RichMessage blocks, group senders/avatars, grouping, dates, forwarding/reply previews | Read-only comparisons across three real groups; synthetic media regressions | Complex blocks and complete sticker/GIF/special-message handling remain incomplete |
| Photos and albums | Up to 10 system-selected photos/videos, caption/removal, album sending/grid, browsing, zoom and confirmed export | Mixed albums in both directions, standalone video, export and double-tap zoom | Originals, quality/editing/reordering, HEIF, continuous pinch and more failure cases remain |
| Video player | Native progressive AVPlayer streaming and uncached seeking/resume; ±30 seconds, seven speeds, temporary 2× hold with rate restoration, tap/double-tap/swipe, controls, mute and background pause | Cold-cache 150-second H.264/AAC MP4, remote seeks, playback through chunks to completion, 1.5×→2×→1.5× and skip controls on device | More codecs/non-faststart/weak-network/call-interruption cases, PiP, subtitles/tracks and quality switching remain |
| Storage and traffic | Per-active-account category/chat clearing, retention/cap, network-specific photo/video/animation limits, traffic totals | Real statistics, selective clearing, video re-fetch and preference retention | Maintenance requires a running process; inactive accounts, upload staging, contact exceptions and automatic gallery saving remain |
| Native appearance | Collapsing chat categories, edge-to-edge home lists, lower floating tabs and HDS titles/settings rows for settings, accounts, storage pages; original compact chat details; system menus/sheets, glass tabs, light/dark/system and safe areas | Page returns, keyboard/draft retention, appearance persistence and system-following on device | Complete accessibility, large text and every system scenario need separate validation |
| Folding and large screens | Width-based design with an unfolded two-pane static capture | Privacy-redacted device illustration | Full folding/rotation/multi-window continuity not accepted; folded form comes first |
| Offline preview | Fictional local fixtures isolated from real accounts | Domain/UI development | Local changes are not cloud delivery |

## Not yet supported

- Server message full-text/in-chat search, cloud folders, full archive/profiles/shared media.
- Arbitrary files, complete voice/music and sticker/GIF workflows, message selection/reactions, group/channel administration.
- Background push/reliable offline alerts, calls, Stories and complete privacy/device-session management.
- PiP, subtitles/multiple tracks, quality switching and all device forms.

Notifications remain roadmap work. Do not depend on the preview for important notifications.

## Verification baseline

The public source passed 329 host tests and compiled with SDK 26. The features were also exercised on a physical device following an update install. These are not full-feature acceptance. Details: [accounts](MULTI_ACCOUNT.md), [display](MESSAGE_DISPLAY.md), [media](MEDIA.md), [video](VIDEO_PLAYER.md), [storage](STORAGE_MANAGEMENT.md), [status](STATUS.md).

Public pages use reviewed assets and synthetic-test descriptions only, without private conversations, phone numbers, device serials, deployment credentials or raw screenshots.
