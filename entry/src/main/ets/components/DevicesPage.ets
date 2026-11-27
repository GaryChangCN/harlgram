import { SubHeaderV2, SubHeaderV2Title } from '@kit.ArkUI';
import { HdsListItemCard, PrefixIcon, SuffixArrow } from '@kit.UIDesignKit';
import { telegramService } from '../services/TelegramService';
import { TdDeviceSession } from '../telegram/TdTypes';
import { HdsPage } from './HdsPage';

@Component
export struct DevicesPage {
  @Prop dark: boolean = false;
  onBack: () => void = () => {};
  @State private sessions: TdDeviceSession[] = [];
  @State private loading: boolean = true;
  @State private busy: boolean = false;
  @State private error: string = '';
  @State private selected: TdDeviceSession | undefined = undefined;
  @State private detailVisible: boolean = false;
  private owner: string = '';
  private present: boolean = false;
  aboutToAppear(): void {
    this.present = true;
    this.owner = telegramService.activeAccount();
    this.refresh();
  }
  aboutToDisappear(): void { this.present = false; }
  private active(): boolean { return this.present && this.owner === telegramService.activeAccount(); }
  private async refresh(): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      const sessions = await telegramService.deviceSessions();
      if (this.active()) { this.sessions = sessions; }
    } catch {
      if (this.active()) { this.error = '设备列表加载失败，请重试'; }
    } finally {
      if (this.active()) { this.loading = false; }
    }
  }

  private async terminate(item: TdDeviceSession): Promise<void> {
    if (item.is_current || this.busy || !this.active()) { return; }
    this.busy = true;
    try {
      const prompt = this.getUIContext().getPromptAction();
      const result = await prompt.showDialog({ title: '退出此设备？',
        message: (item.device_model || item.application_name) + ' 将退出当前 Telegram 账户。',
        buttons: [{ text: '取消', color: '#718398' }, { text: '退出设备', color: '#D56464' }] });
      if (result.index !== 1 || !this.active()) { return; }
      await telegramService.terminateDevice(item);
      if (this.active()) {
        this.detailVisible = false;
        this.sessions = this.sessions.filter((session: TdDeviceSession) => session.id !== item.id);
        await this.refresh();
      }
    } catch {
      if (this.active()) { this.getUIContext().getPromptAction().showToast({ message: '未能退出设备，请刷新后重试。新登录的设备可能暂时受限。' }); }
    } finally { if (this.active()) { this.busy = false; } }
  }

  private deviceIcon(item: TdDeviceSession): Resource {
    const type = item.device_type?.['@type'] || '';
    if (item.is_current || type === 'sessionDeviceTypeAndroid' || type === 'sessionDeviceTypeIphone') {
      return $r('sys.media.ohos_ic_public_device_phone');
    }
    if (type === 'sessionDeviceTypeIpad') { return $r('sys.media.ohos_ic_public_device_pad'); }
    if (/Chrome|Safari|Firefox|Edge|Opera|Brave|Vivaldi/.test(type)) { return $r('sys.media.ohos_ic_public_web'); }
    return $r('sys.media.ohos_ic_public_device_matebook');
  }

  @Builder
  private section(title: string, current: boolean) {
    if (this.sessions.some((item: TdDeviceSession) => item.is_current === current)) {
      ListItem() {
        SubHeaderV2({ title: new SubHeaderV2Title({ secondaryTitle: title }) })
      }
      ListItemGroup({ style: ListItemGroupStyle.CARD }) {
        ForEach(this.sessions.filter((item: TdDeviceSession) => item.is_current === current), (item: TdDeviceSession) => {
          ListItem() {
            HdsListItemCard({
              prefixItem: new PrefixIcon({ iconValue: { image: this.deviceIcon(item) } }),
              textItem: { primaryText: { text: item.device_model || item.platform || '设备' },
                secondaryText: { text: [item.application_name, item.location].filter((value: string) => !!value).join(' · ') } },
              suffixItem: new SuffixArrow(), cardBackgroundColor: Color.Transparent,
              onClick: () => { this.selected = item; this.detailVisible = true; }
            }).width('100%')
          }
        }, (item: TdDeviceSession) => item.id)
      }.divider({ strokeWidth: 0.5, startMargin: 56, endMargin: 16, color: $r('sys.color.ohos_id_color_list_separator') })
    }
  }

  @Builder
  private detail(item: TdDeviceSession) {
    Scroll() {
      Column({ space: 10 }) {
        Text(item.device_model || item.platform || '设备').fontSize(21).fontWeight(FontWeight.Medium)
        Text([item.application_name, item.application_version, item.platform, item.system_version]
          .filter((value: string) => !!value).join(' ')).fontColor($r('sys.color.font_secondary'))
        Text([item.location, new Date(item.last_active_date * 1000).toLocaleString()]
          .filter((value: string) => !!value).join(' · ')).fontColor($r('sys.color.font_secondary'))
        if (!item.is_current) {
          Button('退出此设备').role(ButtonRole.ERROR).buttonStyle(ButtonStyleMode.NORMAL)
            .width('100%').margin({ top: 14 }).enabled(!this.busy).onClick(() => this.terminate(item))
        }
      }.alignItems(HorizontalAlign.Start).width('100%').padding({ left: 20, right: 20, bottom: 20 })
    }
  }

  @Builder
  private detailSheet() {
    if (this.selected) { this.detail(this.selected) }
  }

  @Builder
  private body() {
    Stack({ alignContent: Alignment.Center }) {
      if (this.sessions.length > 0 || !this.loading) {
        List() {
          if (this.error) {
            ListItem() {
              Column() {
                Text(this.error).fontColor($r('sys.color.font_secondary'))
                Button('重试').buttonStyle(ButtonStyleMode.TEXTUAL).onClick(() => this.refresh())
              }.width('100%')
            }
          }
          this.section('当前设备', true)
          this.section('其他已登录设备', false)
        }.width('100%').height('100%').contentEndOffset(16)
      }
      if (this.loading) { LoadingProgress().width(32).height(32).accessibilityText('正在加载设备') }
    }.width('100%').height('100%')
  }
  build() {
    HdsPage({ title: '设备管理', dark: this.dark, onBack: this.onBack, firstLabel: '刷新', firstSymbol: $r('sys.symbol.arrow_clockwise'),
      firstEnabled: !this.loading && !this.busy, firstAction: () => this.refresh(), content: () => { this.body() } })
      .bindSheet($$this.detailVisible, this.detailSheet(), { height: SheetSize.FIT_CONTENT,
        title: { title: '设备详情' }, showClose: true, preferType: SheetType.BOTTOM })
  }
}
