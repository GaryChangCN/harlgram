import { SymbolGlyphModifier } from '@kit.ArkUI';
import { HdsListItemCard, HdsListItemCardAttribute, PrefixIcon, SuffixTextAndArrow } from '@kit.UIDesignKit';

/** Keep values reactive; the native card owns text, icon, trailing arrow and hit target. */
@Component
export struct HdsSettingsRow {
  @Prop title: string = '';
  @Prop value: string = '';
  @Prop symbol: Resource | undefined = undefined;
  @Prop icon: Resource | undefined = undefined;
  @Prop isEnabled: boolean = true;
  action: () => void = () => {};
  build() {
    HdsListItemCard({
      prefixItem: this.symbol ? new PrefixIcon({ iconValue: { symbol: new SymbolGlyphModifier(this.symbol).fontColor([$r('sys.color.icon_secondary')]) } }) : this.icon ? new PrefixIcon({ iconValue: { image: this.icon } }) : undefined,
      textItem: { primaryText: { text: this.title } },
      suffixItem: new SuffixTextAndArrow({ text: this.value }),
      cardBackgroundColor: Color.Transparent,
      enable: this.isEnabled, onClick: () => this.action()
    }).width('100%')
  }
}
