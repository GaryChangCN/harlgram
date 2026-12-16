# 下载与安装

**1.0.0 Preview 1** · [下载 ARM64 未签名 HAP](https://github.com/GaryChangCN/harlgram/releases/download/v1.0.0-preview.1/Harlgram-arm64-unsigned.hap) · [SHA256SUMS](https://github.com/GaryChangCN/harlgram/releases/download/v1.0.0-preview.1/SHA256SUMS) · [发布说明](https://github.com/GaryChangCN/harlgram/releases/tag/v1.0.0-preview.1)

安装前需在电脑上自行签名，首次登录需填写自己的 Telegram 应用配置。也可[从源码构建](../README.md)。

## 1. 下载并校验

在同一版本的 Assets 中下载 **Harlgram-arm64-unsigned.hap** 和 **SHA256SUMS**，保留原文件名。进入下载目录，按系统执行一条命令。

| 系统 | 校验命令 |
| --- | --- |
| macOS | `shasum -a 256 -c SHA256SUMS` |
| Linux | `sha256sum -c SHA256SUMS` |
| Windows PowerShell | `Get-FileHash .\Harlgram-arm64-unsigned.hap -Algorithm SHA256` |

确认显示 OK，或将 PowerShell 输出与校验文件中的哈希逐位比对。若不一致，请重新下载。

## 2. 在本机签名

准备 HarmonyOS ARM64 设备和带 SDK 26 的 DevEco Studio。项目最低声明 API 24，真机验证基线为 API 26。调试 Profile 需匹配包名 `xyz.3333189.harlgram` 并授权目标设备。若无法取得匹配的 Profile，可下载同版本源码，改用自己注册的包名并在 DevEco Studio 中自动签名构建。

SDK 的 `default/openharmony/toolchains/` 下有 hdc 和 lib/hap-sign-tool.jar。将该目录加入 PATH，使用 DevEco 自带的 Java。以下示例使用 ECC 调试证书，将 JAR 路径、别名和文件名换成本机实际值，按提示输入密码。

`java -jar "lib/hap-sign-tool.jar" sign-app -mode localSign -keyAlias "YOUR_ALIAS" -keystoreFile "debug.p12" -appCertFile "debug.cer" -profileFile "debug.p7b" -signAlg SHA256withECDSA -compatibleVersion 24 -pwdInputMode 1 -inFile "Harlgram-arm64-unsigned.hap" -outFile "Harlgram-signed.hap"`

密钥库、证书与 Profile 仅保存在本机。升级时沿用原包名和签名，避免卸载导致本地会话丢失。

## 3. 安装并登录

1. 在设备上开启开发者模式和 USB 调试，连接电脑并确认授权。运行 `hdc list targets`。
2. 运行 `hdc install -r Harlgram-signed.hap`。连接多台设备时用 `hdc -t DEVICE_ID install -r Harlgram-signed.hap` 指定目标。
3. 在 [my.telegram.org](https://my.telegram.org/) 的 API development tools 申请自己的 API ID 和 API Hash。打开 Harlgram，在欢迎页点「开发者配置」，输入两项并点「继续」，再按提示登录 Telegram。

请将 API Hash、验证码和两步验证密码保密。只想体验界面时，可在欢迎页选择「离线预览」。
