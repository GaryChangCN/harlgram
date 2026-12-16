# Download and install

**1.0.0 Preview 1** · [Download unsigned ARM64 HAP](https://github.com/GaryChangCN/harlgram/releases/download/v1.0.0-preview.1/Harlgram-arm64-unsigned.hap) · [SHA256SUMS](https://github.com/GaryChangCN/harlgram/releases/download/v1.0.0-preview.1/SHA256SUMS) · [Release notes](https://github.com/GaryChangCN/harlgram/releases/tag/v1.0.0-preview.1)

Sign locally before installing. You need your own Telegram application credentials to sign in. [Build from source](../README.en.md).

## 1. Verify the download

Download **Harlgram-arm64-unsigned.hap** and **SHA256SUMS** from the same release. Keep the filenames and run the command for your system in the download directory.

| System | Command |
| --- | --- |
| macOS | `shasum -a 256 -c SHA256SUMS` |
| Linux | `sha256sum -c SHA256SUMS` |
| Windows PowerShell | `Get-FileHash .\Harlgram-arm64-unsigned.hap -Algorithm SHA256` |

Look for OK or compare the PowerShell hash with SHA256SUMS. Download again if the values differ.

## 2. Sign locally

Use an ARM64 HarmonyOS device and DevEco Studio with SDK 26. The declared minimum is API 24. Physical testing covers API 26. Your debug profile must authorize your device and match `xyz.3333189.harlgram`. If unavailable, build the matching source with your own registered bundle name and DevEco automatic signing.

Add the SDK directory `default/openharmony/toolchains/` to PATH for hdc. Use the bundled Java runtime and replace the JAR path, alias and files below with your own. This ECC example prompts for passwords.

`java -jar "lib/hap-sign-tool.jar" sign-app -mode localSign -keyAlias "YOUR_ALIAS" -keystoreFile "debug.p12" -appCertFile "debug.cer" -profileFile "debug.p7b" -signAlg SHA256withECDSA -compatibleVersion 24 -pwdInputMode 1 -inFile "Harlgram-arm64-unsigned.hap" -outFile "Harlgram-signed.hap"`

Keep the keystore, certificate and profile local. Use the same bundle name and signing identity for upgrades to preserve local sessions.

## 3. Install and sign in

1. Enable Developer mode and USB debugging, connect your device and approve the connection. Run `hdc list targets`.
2. Run `hdc install -r Harlgram-signed.hap`. With multiple devices use `hdc -t DEVICE_ID install -r Harlgram-signed.hap`.
3. Get your own API ID and API Hash under API development tools at [my.telegram.org](https://my.telegram.org/). On the welcome screen choose 开发者配置 (Developer configuration), enter both values, tap 继续 (Continue) and sign in.

Keep the API Hash, login code and two-step password private. Choose 离线预览 for an offline tour.
