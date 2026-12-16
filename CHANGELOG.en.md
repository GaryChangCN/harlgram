# Changelog

This log covers previews and source changes. See [features](docs/FEATURES.en.md) for current scope and evidence, and the [roadmap](docs/ROADMAP.en.md) for plans. [中文](CHANGELOG.md).

## 1.0.0 Preview 1 · 2026-12-16

**1.0.0 Preview 1** · [Download unsigned ARM64 HAP](https://github.com/GaryChangCN/harlgram/releases/download/v1.0.0-preview.1/Harlgram-arm64-unsigned.hap) · [SHA256SUMS](https://github.com/GaryChangCN/harlgram/releases/download/v1.0.0-preview.1/SHA256SUMS) · [Release notes](https://github.com/GaryChangCN/harlgram/releases/tag/v1.0.0-preview.1)

- First unsigned HarmonyOS preview. [Verify, sign and install](docs/INSTALL.en.md) before configuring your own Telegram API credentials.

## Unreleased · 2026-11-27

- Double-tap message text or captions to open a full-screen reader and copy a selected passage.
- View active devices and confirm individual sign-out from device details. Open the scanner in Settings to authorize a new device, open a link or copy text.
- Chat categories collapse on scroll and return on reverse scroll. Home content extends behind the gesture area, with lower floating tabs and monochrome settings icons.

- Fix clipped chat categories with real native tab content and horizontal switching.
- Route Telegram username/bot/message links inside the app without automatically starting bots or joining chats; other link types remain bounded.
- Add server public bot/user/group/channel discovery and account-scoped TDLib recent results, removal/clearing, debounce, timeout/retry and stale-response isolation. Results can show usernames and bot identity. A physical device verified public bot discovery, opening its chat, and retaining and clearing recent results after restart.

## Unreleased · 2026-11-01

### Changed and fixed

- HDS native titles, settings rows and button hierarchy for settings, accounts and storage pages, with improved search, selection and back navigation. AGENTS.md links the shared design guidelines.
- Chat details retain the original avatar, compact header and expandable conversation actions, preserving navigation, messages, drafts and media layout.

### Validation and limitations

- Navigation, keyboard handling and original-draft retention have designated-device evidence. Other window forms, large text and complete accessibility require separate validation.
- Website features, roadmap and bilingual changelog are regenerated together. This is a source preview, not a HAP release.

## Unreleased · 2026-10-31

### Added

- Multiple accounts, nested account manager and avatars; isolated credentials/database/media policy; unfinished logins stay out of the account list.
- Up to 10 mixed photos/videos, album sending/grids, browsing and confirmed system export.
- Progressive native video, uncached seeking/automatic resume, ±30 seconds, seven speeds and temporary 2× hold with restoration; tap/double-tap/swipe controls and background pause.
- Category/per-chat cache management, retention/caps, network-specific media limits and traffic statistics.
- Common RichMessage blocks, text entities, group avatars/grouping, forwarding and reply previews.
- Dedicated website Features, Roadmap and Changelog navigation, generated from shared bilingual Markdown.

### Fixed

- Login errors, duplicate submissions, resend/timeout handling and project branding on startup/login.
- Message-bottom following, keyboard anchors, media proportions and odd album layouts.
- Asynchronous seek/play intent races, stale progress, missing cache paths/cold starts and player-control placement/readability.
- Reactive storage settings and stale account/file-update isolation.

### Documentation and validation

- Prioritized roadmap with acceptance criteria, current capabilities separated from plans, and the detailed Web A matrix retained.
- 316 host tests, real SDK 26 signed compilation and device update-install/launch passed. Two-account, cross-client media, cold-cache video and gesture evidence is recorded separately. No claim covers every codec/device.
- API secrets, signing, sessions, databases, raw screenshots/logs and private deployment addresses remain excluded. This is a source development preview.

## Initial source publication · 2026-10-29

- Native HarmonyOS NEXT/ArkUI foundation, pinned TDLib/security integration, real authentication and basic chats/message actions.
- GPL-3.0-or-later, dependency notices, development/AI handoff docs, build/device scripts, public-file checks and redacted illustrations.
- Chinese-default/English README and static website on the default GitHub Pages domain.

Unreleased or unverified features are not retroactively labeled released; Git history is authoritative for actual merges.
