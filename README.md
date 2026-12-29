# Glimbo

Glimbo is a local-first subscription tracker for iOS, Android, and web, built with Expo.

## What it does

- Onboarding: a three-step welcome tour on first launch, replayable from Settings.
- Dashboard: monthly total, next renewal, upcoming renewals, and top categories.
- Subscriptions: active, all, and cancelled lists with swipe actions on iOS and row actions on Android.
- Provider picker: filter by category, pick from AI, Cloud, Software, Shopping, Entertainment & Media, Music, Fitness, News, and Utilities brands, or add a custom provider with your own image and color.
- Plan tags: brand names stay plain. Users add optional plan or tier tags such as Pro, Plus, Family, or Student in details.
- Quick add: a native bottom sheet on iOS and Android with a simplified form. Full details stay in Edit.
- Edit: name, amount, currency, billing cycle, renewal date, category, notes, and reminder mode.
- Detail: renewal status, calendar sync state, price history, and price increase alerts.
- Charts: monthly spend by category and a six-month renewal forecast.
- Calendar sync: writes one-way renewal events to the calendar you pick with `expo-calendar`.
- Reminders: local notifications and calendar alarms for your chosen reminder days.
- Settings: appearance, currency, reminder days, reminder time, calendar choice, and app lock. Android uses native segmented buttons, dropdown menus, and a time picker.
- App lock: Face ID, Touch ID, or passcode through `expo-local-authentication`.

All data stays on the device. There is no login, no server, and no telemetry.

## Design

Native screens use Expo UI: SwiftUI on iOS and Jetpack Compose on Android.
Web uses React Native Web components with a sidebar or bottom dock.
The palette is a deep teal accent on a soft neutral background, with light and dark modes.

## Tech stack

- Bun for packages and scripts
- Expo (React Native), TypeScript, Expo Router
- `@expo/ui` SwiftUI and Jetpack Compose components
- `expo-sqlite` with Drizzle ORM
- `expo-calendar`, `expo-notifications`, `expo-local-authentication`
- `expo-symbols`, `@expo/material-symbols`, `@expo/vector-icons`
- `react-native-svg` for web and Android charts, Swift Charts for iOS
- Zod for validation, `expo-haptics` for feedback
- Jest with `jest-expo` and `@testing-library/react-native`

## Setup

```bash
bun install
bunx expo start
```

Press `i` for iOS, `a` for Android, or `w` for web.
Calendar sync and app lock need a real device or a development build.

## Scripts

```bash
bun run test         # Jest unit tests
bun run typecheck    # TypeScript check
bun run db:generate  # Generate migrations after schema changes
```

## Project structure

```
app/                Expo Router screens with native tabs
components/screens/ Platform-specific screens (web, .ios.tsx, .android.tsx)
components/native/  Expo UI Host wrappers and palettes
components/         Web shell, web primitives, SVG bar chart
db/                 Drizzle schema, client, queries
drizzle/            Generated migrations
lib/                Billing, money, subscriptions, calendar, notifications, settings
__tests__/          Jest tests
```

## Data model

Three SQLite tables:

- `subscriptions`: `id`, `name`, `amount_cents`, `currency`, `billing_cycle`, `next_renewal_date`, `category`, `notes`, `status`, `calendar_event_id`, `reminder_mode`, `created_at`
- `price_history`: `id`, `subscription_id`, `amount_cents`, `effective_date`
- `settings`: `key`, `value`

Money is stored as integer cents.

## Calendar sync

Calendar sync is one-way from the app to the device calendar.

- Connect from Settings. Pick a calendar or let the app create "Glimbo".
- Event title: `[Name] renews: [amount]`.
- Event date: the next renewal date, as an all-day event.
- Alarm: the reminder days chosen in Settings.
- Notes: billing cycle and a `glimbo://subscription/[id]` link.
- Missing events are recreated on app open. Revoked permission keeps local data safe.
- Past renewals roll forward to the next cycle on app open.

## Privacy

Glimbo keeps subscriptions, notes, price history, and settings in a local SQLite database.
Calendar events go only to the device calendar the user chooses. Reminders are local notifications.

## License

Apache License 2.0. See [LICENSE](LICENSE).
