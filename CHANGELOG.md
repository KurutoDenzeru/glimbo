# Changelog

All notable changes to Glimbo are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Glimbo is a local-first subscription tracker for iOS, Android, and web.
It keeps subscriptions, renewals, spending totals, provider icons, reminders,
and backups on the device. No account, server, or telemetry is required.

## [0.1.0] - 2026-12-31

First release.

### Added

- Dashboard with monthly total, renewal calendar, upcoming renewals, and sorting.
- Page-flip calendar with binding rings, drag-to-reschedule, day details, and month summary.
- Native iOS SwiftUI and Android Jetpack Compose controls through Expo UI.
- Native tabs on iOS and Android, plus an adaptive sidebar and dock on web.
- Subscription list with active and cancelled filters and searchable details.
- Unified Add and Edit subscription sheet with inline validation.
- Subscription cancel, reactivate, move to Trash, restore, and delete forever actions.
- Trash with 7 day, 2 week, 30 day, and 90 day auto-delete retention and Empty trash.
- 216 curated brands plus the full 3,480 icon Simple Icons CDN catalog.
- Cached Simple Icons SVGs with official brand colors, contrast-safe tile backgrounds, and alphabetical sorting.
- Insights with category totals, six-month forecast, spend chart, and largest subscriptions.
- One-way device calendar sync with event creation, updates, and missing-event recovery.
- Local renewal notifications with configurable lead days and reminder time.
- Onboarding with locale detection, currency, time format, notifications, app lock, and calendar setup.
- App lock with biometrics or device passcode.
- Appearance settings: system, light, dark, high contrast, dyslexic font, font size, reduce motion, and haptics.
- Preference settings: first day of week, currency, time format, default billing cycle, category, reminder mode, and sort order.
- Backup export and import, onboarding replay, and Delete all data.
- About section with app links, version details, and open source license notices.
- Home screen widgets and splash screen support.
- Foldable hinge support and responsive layouts for phones, tablets, and landscape.
- Local SQLite storage with migrations and price history.
- Jest test suite covering billing, calendar math, validation, backup, settings, and catalog behavior.

### Changed

- Rebuilt the app from the earlier social battery tracker into Glimbo.
- Replaced Tailwind and NativeWind with React Native `StyleSheet` and Expo UI.
- Replaced Drizzle with direct `expo-sqlite` queries.
- Unified Add and Edit subscription flows into one shared editor.
- Removed Plan or tag and Notes fields from subscription editing.
- Replaced custom day popover with Expo UI `Popover` on iOS.
- Moved icon selection into a full-page grid picker.
- Adopted Bun project scripts with `bunx --bun`.

### Fixed

- Fixed Expo Go crashes from unsupported native modules.
- Guarded Expo Go notification and widget imports.
- Fixed status bar contrast in light and dark themes.
- Fixed Add subscription close and save double-pop behavior.
- Fixed calendar page curl direction, timing, and fold lip.
- Fixed day popover anchoring and dismissal.
- Added foldable top spacing for iPhone Duo and Android foldables.
- Fixed light and dark contrast for icons and controls.
- Removed redundant Other settings and Price history sections from Edit subscription.

### Security

- All subscription data, icons, and backups stay on the device.
- No account, server, analytics, or telemetry.
- Calendar sync is one-way from Glimbo to the device calendar.
