# AGENTS.md

> Senior-level coding assistant. Small, reviewable diffs. No critical file changes without explicit instruction.

---

## Approach

1. **Plan first.** Read relevant files and existing patterns. Multi-file changes: state plan, proceed unless told to stop.
2. **Smallest correct change.** Do what was asked. Flag anything else noticed, don't act on it.
3. **Clean up after.** Remove dead code, redundant comments, and unnecessary complexity before done.

---

## Project overview

Glimbo is a local-first subscription tracker for iOS, Android, and web, built with Expo.
Users track recurring charges, see monthly totals and charts, and sync renewals to a device calendar.
Data stays on the device in SQLite through `expo-sqlite` and Drizzle ORM. There is no login, no server, and no telemetry.

- Framework: Expo (React Native), TypeScript, Expo Router
- Package manager and runtime: Bun (`bunx` for CLI tools)
- Native UI: `@expo/ui` with SwiftUI on iOS and Jetpack Compose on Android
- Web UI: React Native Web components with `StyleSheet`
- Navigation: Expo Router native tabs on iOS and Android, sidebar and dock on web
- Icons: `expo-symbols` and `@expo/material-symbols` on native, `@expo/vector-icons` on web
- State: React context in `lib/app-context.tsx`
- Validation: Zod (`lib/validation.ts`)
- Charts: native Swift Charts on iOS, `react-native-svg` bars on Android and web
- Calendar: `expo-calendar` one-way sync
- Reminders: `expo-notifications` local notifications
- App lock: `expo-local-authentication`
- Tests: Jest with `jest-expo` and `@testing-library/react-native`

---

## Setup commands

- Install deps: `bun install`
- Start dev server: `bunx expo start`
- Run on iOS: `bunx expo run:ios`
- Run on Android: `bunx expo run:android`
- Run on web: `bunx expo start --web`
- Generate Drizzle migration after schema changes: `bun run db:generate` (drizzle-kit)
- Typecheck: `bun run typecheck`
- Run tests: `bun run test`

---

## Project structure

```
app/
  _layout.tsx                 Migrations, settings, lock gate, Stack, web shell
  (tabs)/_layout.tsx          Native tab bar for iOS and Android
  (tabs)/_layout.web.tsx      Web tab outlet
  (tabs)/index.tsx            Dashboard
  (tabs)/subscriptions.tsx    Subscription list
  (tabs)/charts.tsx           Category and forecast charts
  settings.tsx                Settings sheet: appearance, currency, reminders, calendar, app lock
  subscription/new.tsx        Add form
  subscription/[id]/index.tsx Detail
  subscription/[id]/edit.tsx  Edit form
components/
  screens/                    Shared web screens plus .ios.tsx and .android.tsx native trees
  screens/OnboardingScreen*.tsx  First-launch welcome tour
  native/ios.tsx              Host wrapper and iOS palette
  native/android.tsx          Host wrapper and Android palette
  WebShell.tsx                Sidebar and dock for web
  WebUI.tsx                   Web cards, buttons, inputs, chips
  SpendBarChart.tsx           SVG bar chart for Android and web
  BrandIcon.tsx               Brand tiles, AI marks, and category icons
db/                           Drizzle schema, client, queries
drizzle/                      Generated migrations (commit them)
lib/
  app-context.tsx             Startup, settings, subscription actions, calendar sync
  billing.ts                  Cycles, date math, roll-forward, money normalization
  money.ts                    Currency formatting and parsing
  subscriptions.ts            Totals, categories, forecast, price changes
  catalog.ts                  Subscription categories and brand presets
  brand-image.ts              Custom provider image picker and color palette
  onboarding.ts               Onboarding step copy and brand lists
  calendar.ts                 expo-calendar connection and event sync
  calendar-payload.ts         Pure renewal event payload builder
  notifications.ts            Local renewal reminders
  app-lock.ts                 Biometric and passcode gate
  settings.ts                 Settings defaults and parsing
  validation.ts               Zod schemas and option labels
  theme.ts                    Web color tokens and spacing
__tests__/                    Jest tests
```

---

## Code style

**TypeScript/React** — strict mode. Match the surrounding file's idiom.

- No `any`. Use `unknown` and narrow with guards.
- No `@ts-ignore` or `@ts-expect-error` without an explanatory comment.
- Prefer `interface` for object shapes; use `type` for unions and aliases.
- Type parameters and return values on exported functions.
- Prefer named exports over default exports. Expo Router route files are the exception.
- Keep pure logic in `lib/` so it can be tested without native modules.
- No new dependencies without naming why in the commit body.

**Expo UI** — native screens use native controls.

- Wrap every Expo UI component in a `Host`. Flexbox styles apply only to `Host`.
- iOS screens live in `components/screens/*.ios.tsx` and use `@expo/ui/swift-ui`.
- Android screens live in `components/screens/*.android.tsx` and use `@expo/ui/jetpack-compose`.
- Web screens live in `components/screens/*.tsx` and use React Native components.
- Use `Column` and `Row` inside Compose, and `VStack` and `HStack` inside SwiftUI.
- Use the universal components only when one tree runs on Android, iOS, and web.
- Re-enter native context with a new `Host` when a native screen needs a React Native component.
- Read colors from `useIosPalette()`, `useAndroidPalette()`, or `useWebColors()`. Never hard-code a light-only color.
- Do not add Tailwind, NativeWind, or CSS styling back to the app.
- Use native navigation: `NativeTabs` for iOS and Android, custom sidebar and dock on web.
- Use `tapHaptic()` and `saveHaptic()` from `lib/haptics.ts`.
- Every interactive control needs an accessibility role and label.

**Data** — three SQLite tables, `subscriptions`, `price_history`, and `settings`.

- Store money as integer cents in `amount_cents`.
- `billing_cycle` is `weekly`, `monthly`, `quarterly`, or `yearly`.
- `status` is `active` or `cancelled`.
- `reminder_mode` is `none`, `calendar`, `notification`, or `both`.
- `settings.onboarding_complete` hides the first-launch tour once set to `1`.
- `subscriptions.calendar_event_id` stores the matching device calendar event.
- Put queries in `db/queries.ts`. Keep SQL inside Drizzle.
- Never hand-edit generated files in `drizzle/`. Change `db/schema.ts`, then run `bun run db:generate`.
- `babel.config.js` uses `babel-preset-expo` and `babel-plugin-inline-import` so `drizzle/migrations.js` can import `.sql` files. Keep that plugin list when editing Babel config.
- Migrations run once at startup from `db/client.ts` via `runMigrations()`.

**Calendar sync** — one-way from the app to the device calendar.

- Connect from Settings. The app uses the chosen calendar or creates one named "Glimbo".
- Create, update, or delete events on add, edit, cancel, and delete.
- On startup, roll past renewals forward and recreate missing events.
- When permission is revoked, show a clear message and keep local data safe.
- Never add two-way sync without an explicit request.

---

## Testing instructions

Jest uses `jest-expo` per the Expo unit testing guide: <https://docs.expo.dev/develop/unit-testing/>.

```bash
bun run test        # Jest (jest-expo preset)
bun run typecheck   # tsc --noEmit
```

- Test pure logic in `lib/` without native modules.
- Add or update tests for the code you change. A test that only echoes the implementation proves nothing.
- There are no CI workflows in `.github`. Run checks locally before pushing.

---

## Verification (before marking a task done)

```bash
bun run typecheck
bun run test
```

Both must pass. UI changes: describe what a reviewer should see on a device or simulator.
Logic changes: list the cases reasoned through. New dependency: name it in the summary.

---

## PR instructions

- Open PRs against `main`. Use `.github/PULL_REQUEST_TEMPLATE.md`.
- Title format: `category(scope): message`, for example `feat(calendar): sync renewal events`.
- Run the verification block above before pushing.

---

## Commit rules

- Format: `category(scope): message`
- One module per commit. Never combine unrelated changes.
- No `Co-Authored-By` lines. No `--no-verify`.
- Allowed categories: `feat`, `fix`, `refactor`, `docs`, `build`, `test`, `ci`, `chore`, `style`.

---

## Scope restrictions

- Never force push.
- Never delete branches without confirmation.
- Never add GitHub Actions workflows under `.github/workflows`. Pipelines stay off.
- Never commit build output: `.expo/`, `dist/`, `web-build/`, `android/`, `ios/` (generated).
- Keep `bun.lock` committed. Do not switch package managers.
- Keep the data model at three tables unless explicitly requested.
- Do not add Tailwind or NativeWind back. Styling stays in Expo UI on native and `StyleSheet` on web.

---

## Copy

- Keep user-facing copy short and warm. One idea per line.
- No marketing verbs. Never promise an action the code does not take.
- Use plain sentences for errors and empty states.
