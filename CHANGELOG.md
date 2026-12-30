# Changelog

All notable changes to Glimbo are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Glimbo is a private subscription tracker for iPhone, iPad, Android, and web.
Your subscriptions, renewals, and spending stay on your device.

## [0.1.0] - 2026-12-31

First release.

### Added

- A home dashboard with monthly spending, renewals, and upcoming charges.
- A paper-style calendar with month turns, drag-to-reschedule, day details, and month summaries.
- Subscription lists with active and cancelled filters.
- One simple form for adding and editing subscriptions.
- Cancel, reactivate, move to Trash, restore, and delete forever actions.
- Trash with automatic cleanup after 7 days, 2 weeks, 30 days, or 90 days.
- Thousands of brand icons in their real colors, saved for offline use.
- Charts for spending by category, next six months, and largest subscriptions.
- One-way calendar sync and local renewal reminders.
- A first-launch setup flow for language, currency, time format, reminders, app lock, and calendar.
- App lock with Face ID, Touch ID, or device passcode.
- Light and dark modes, high contrast, larger text, dyslexia-friendly font, reduced motion, and haptic feedback.
- Defaults for new subscriptions, first day of week, sort order, and reminder style.
- Backup export and import, onboarding replay, and Delete all data.
- About page with links, version details, and open source licenses.
- Home screen widgets, splash screen, and layouts for phones, tablets, foldables, and landscape.
- Simple price history tracking.

### Changed

- Rebuilt Glimbo as a subscription tracker with a new look and feel.
- Used native controls on iOS and Android and a custom layout on web.
- Simplified subscription forms and removed plan tags and notes.
- Moved icon picking into a full-page searchable grid.

### Fixed

- Fixed crashes when opening Glimbo in Expo Go.
- Fixed status bar icons in light and dark modes.
- Fixed the calendar page turn and day popover behavior.
- Fixed adding a subscription and closing the form.
- Fixed spacing on foldable phones.
- Fixed icon and button contrast in light and dark modes.

### Security

- All data stays on the device.
- No account, server, ads, or tracking.
- Calendar sync only writes to the device calendar.
