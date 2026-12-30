# 📡 Glimbo — Local-First Subscription Tracker

[![Expo](https://shieldcn.dev/badge/Expo-SDK%2058-000020.svg?variant=branded&size=xs&logo=expo)](https://docs.expo.dev)
[![React Native](https://shieldcn.dev/badge/React%20Native.svg?variant=branded&size=xs&logo=react)](https://reactnative.dev)
[![TypeScript](https://shieldcn.dev/badge/TypeScript.svg?variant=branded&size=xs&logo=typescript)](https://www.typescriptlang.org)
[![Platforms](https://shieldcn.dev/badge/platforms-iOS%20%7C%20Android%20%7C%20Web-0e7c66.svg?variant=branded&size=xs&logo=expo)](#-getting-started)
[![Apache-2.0](https://shieldcn.dev/badge/license-Apache--2.0-2563eb.svg?variant=branded&size=xs&logo=opensourceinitiative)](./LICENSE)

Local-first subscription tracker for iOS, Android, and web. Track renewals, spending, and provider icons with native Expo UI, calendar sync, local reminders, and no account or server.

## 📸 Screenshots

| iOS | Android |
| --- | --- |
| <img src="docs/screenshots/home-ios.png" width="280" alt="Glimbo Dashboard on iOS"> | <img src="docs/screenshots/home-android.png" width="280" alt="Glimbo Dashboard on Android"> |
| <img src="docs/screenshots/add-ios.png" width="280" alt="Add subscription on iOS"> | <img src="docs/screenshots/add-android.png" width="280" alt="Add subscription on Android"> |

## ⚡ Getting Started

Clone the repo, install dependencies, and start Expo:

```bash
git clone https://github.com/KurutoDenzeru/glimbo.git
cd glimbo
bun install
bunx expo start
```

Press `i` for iOS, `a` for Android, or `w` for web. You can also run `bun run ios`, `bun run android`, or `bun run web`.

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
```

Before opening a pull request, run `bun run typecheck` and `bun run test`.

## 🤝🏻 Contributing

Contributions are welcome, whether you are fixing bugs, improving docs, or adding features.

Read [CONTRIBUTING.md](./CONTRIBUTING.md) for the workflow and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) for community expectations. Report security issues through [SECURITY.md](./SECURITY.md).

## ⚖️ License

This project is released under the Apache License 2.0. See [LICENSE](./LICENSE) for the full text.
