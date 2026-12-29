# 📡 Glimbo — Local-First Subscription Tracker

[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo)](https://docs.expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Platforms](https://img.shields.io/badge/Platforms-iOS%20%7C%20Android%20%7C%20Web-0E7C66)](#-tech-stack)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue)](./LICENSE)

Local-first subscription tracker for iOS, Android, and web. Track renewals, spending, and provider icons with native Expo UI, calendar sync, local reminders, and no account or server.

## ✨ Features

- **Native UI on every platform**: SwiftUI on iOS and Jetpack Compose on Android through `@expo/ui`. Web uses React Native Web with a sidebar and dock.
- **Dashboard**: Monthly total, next renewal, upcoming renewals, and top spending categories.
- **Subscriptions**: Active, all, and cancelled lists with swipe actions on iOS and row actions on Android.
- **Provider picker**: Filter by category and pick from AI, Cloud, Software, Shopping, Entertainment & Media, Music, Fitness, News, and Utilities brands.
- **Custom providers**: Add your own provider with a photo, tile color, and category through `expo-image-picker`.
- **Plan tags**: Brand names stay plain. Add optional plan or tier tags such as Pro, Plus, Family, or Student in details.
- **Quick add**: Native bottom sheet on iOS and Android with a simplified form. Full options stay in Edit.
- **Price history**: Records price changes and shows a price increase alert on the detail screen.
- **Charts**: Monthly spend by category and a six-month renewal forecast. Swift Charts on iOS and `react-native-svg` on Android and web.
- **Calendar sync**: One-way renewal events through `expo-calendar`, with alarms, deep links, and missing-event recovery.
- **Reminders**: Local notifications and calendar alarms for your chosen reminder days.
- **Settings**: Appearance, currency, reminder days, reminder time, calendar choice, onboarding replay, and app lock. Android uses native segmented buttons, dropdown menus, and a time picker.
- **App lock**: Face ID, Touch ID, or passcode through `expo-local-authentication`.
- **Onboarding**: Three-step welcome tour on first launch, replayable from Settings.
- **Light and dark themes**: System, light, and dark modes across native and web.
- **Local by default**: No login, no server, and no telemetry.

## 🧱 Tech Stack

- [Expo](https://docs.expo.dev) + [React Native](https://reactnative.dev) + [TypeScript](https://www.typescriptlang.org): Cross-platform app foundation.
- [Expo Router](https://docs.expo.dev/router/introduction/): Native tabs, stack sheets, and deep links.
- [Expo UI](https://docs.expo.dev/versions/latest/sdk/ui/): SwiftUI and Jetpack Compose components for native screens.
- [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) + [Drizzle ORM](https://orm.drizzle.team): Local SQLite schema, queries, and migrations.
- [expo-calendar](https://docs.expo.dev/versions/latest/sdk/calendar/): One-way renewal sync to the device calendar.
- [expo-notifications](https://docs.expo.dev/versions/latest/sdk/notifications/): Local renewal reminders.
- [expo-local-authentication](https://docs.expo.dev/versions/latest/sdk/local-authentication/): Biometric and passcode app lock.
- [expo-image-picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/): Custom provider photos.
- [expo-symbols](https://docs.expo.dev/versions/latest/sdk/symbols/), [@expo/material-symbols](https://www.npmjs.com/package/@expo/material-symbols), [@expo/vector-icons](https://icons.expo.fyi): Native and brand icons.
- [react-native-svg](https://github.com/software-mansion/react-native-svg): Android and web charts.
- [Zod](https://zod.dev): Form and settings validation.
- [Jest](https://docs.expo.dev/develop/unit-testing/) + `jest-expo`: Unit tests for billing, money, catalog, subscriptions, and calendar payloads.

## ⚡ Getting Started

Clone the repo, install dependencies, and start Expo:

```bash
git clone https://github.com/KurutoDenzeru/glimbo.git
cd glimbo
bun install
bunx expo start
```

Press `i` for iOS, `a` for Android, or `w` for web. You can also run `bun run ios`, `bun run android`, or `bun run web`.

### Requirements

| Need | Detail |
|---|---|
| Bun | Package manager and script runner for this project. |
| iOS | Xcode with an iOS Simulator, or a physical iPhone with a development build. |
| Android | Android SDK and emulator, or a physical Android device. The local AVD is `Glimbo_Android_17`. |
| Web | Any modern browser. |
| Native modules | Calendar sync, notifications, app lock, and image picking need a development build or real device. |

Create a native development build when you need native modules:

```bash
bunx expo run:ios
bunx expo run:android
```

## 📦 Build for Production

Export static web files or build native apps:

```bash
bunx expo export --platform web
bunx expo run:ios --configuration Release
bunx expo run:android --variant release
```

Native builds use Expo prebuild output in `ios/` and `android/`. Both folders are generated and ignored by git. Run `bunx expo prebuild --clean` after changing native config or plugins.

## 🧪 Checks

```bash
bun run typecheck   # tsc --noEmit
bun run test        # Jest unit tests
bun run db:generate # Generate Drizzle migrations after schema changes
```

Before opening a pull request, run `bun run typecheck` and `bun run test`.

## 🗂️ Project Structure

The app is split into platform screens, shared data logic, and testable helpers:

```text
app/
  _layout.tsx                 Migrations, settings, lock gate, Stack, web shell
  (tabs)/_layout.tsx          Native tabs for iOS and Android
  (tabs)/index.tsx            Dashboard
  (tabs)/subscriptions.tsx    Subscription list
  (tabs)/charts.tsx           Category and forecast charts
  settings.tsx                Settings sheet
  subscription/new.tsx        Quick-add bottom sheet
  subscription/[id]/index.tsx Detail
  subscription/[id]/edit.tsx  Full edit form
components/
  screens/                    Shared web screens plus .ios.tsx and .android.tsx native trees
  native/                     Expo UI Host wrappers, palettes, and iOS sheet header
  BrandIcon.tsx               Brand tiles, AI marks, custom images, category icons
  SpendBarChart.tsx           SVG bar chart for Android and web
  WebShell.tsx                Sidebar and dock for web
  WebUI.tsx                   Web cards, buttons, inputs, chips
db/
  schema.ts                   Drizzle schema for subscriptions, price_history, settings
  client.ts                   Opens SQLite and runs migrations
  queries.ts                  Local queries
drizzle/                      Generated migrations and metadata
lib/
  app-context.tsx             Startup, settings, subscription actions, calendar sync
  billing.ts                  Cycles, date math, roll-forward, monthly normalization
  money.ts                    Currency formatting and parsing
  subscriptions.ts            Totals, categories, forecast, price changes
  catalog.ts                  Subscription categories and brand presets
  brand-image.ts              Custom provider image picker and color palette
  onboarding.ts               Onboarding steps
  calendar.ts                 expo-calendar connection and event sync
  calendar-payload.ts         Pure renewal event payload builder
  notifications.ts            Local renewal reminders
  app-lock.ts                 Biometric and passcode gate
  settings.ts                 Settings defaults and parsing
  validation.ts               Zod schemas and option labels
  theme.ts                    Web color tokens and spacing
__tests__/                    Jest tests
```

## 📊 Data Model

Three SQLite tables store everything on device:

- `subscriptions`: `id`, `name`, `amount_cents`, `currency`, `billing_cycle`, `next_renewal_date`, `category`, `plan`, `brand_id`, `brand_image`, `brand_color`, `notes`, `status`, `calendar_event_id`, `reminder_mode`, `created_at`
- `price_history`: `id`, `subscription_id`, `amount_cents`, `effective_date`
- `settings`: `key`, `value`

Money is stored as integer cents. Custom provider images are stored as data URIs in `brand_image`.

## 📅 Calendar Sync

Calendar sync is one-way from the app to the device calendar.

- Connect from Settings. Pick a calendar or let the app create "Glimbo".
- Event title: `[Name] renews: [amount]`.
- Event date: the next renewal date, as an all-day event.
- Alarm: the reminder days chosen in Settings.
- Notes: billing cycle and a `glimbo://subscription/[id]` deep link.
- Missing events are recreated on app open. Revoked permission keeps local data safe.
- Past renewals roll forward to the next cycle on app open.

## 🔒 Privacy

Glimbo keeps subscriptions, notes, price history, provider images, and settings in a local SQLite database. Calendar events go only to the device calendar you choose. Reminders are local notifications. There is no account, no server, and no analytics.

## 🤝🏻 Contributing

Contributions are welcome, whether you are fixing bugs, improving docs, or adding features.

Read [CONTRIBUTING.md](./CONTRIBUTING.md) for the workflow and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) for community expectations. Report security issues through [SECURITY.md](./SECURITY.md).

## ⚖️ License

This project is released under the Apache License 2.0. See [LICENSE](./LICENSE) for the full text.
