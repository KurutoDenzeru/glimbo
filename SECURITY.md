# Security Policy

Glimbo is a local-first mobile app. It has no account system, no telemetry,
and no server that receives your data. This policy covers the app, its local
database, and its reminder notifications.

## Supported versions

| Version | Supported |
| ------- | --------- |
| 1.0.x   | Yes       |
| Older   | No        |

Development builds from `main` are supported for reports that also reproduce
on the latest release.

## Reporting a vulnerability

Use GitHub private vulnerability reporting:

<https://github.com/KurutoDenzeru/Glimbo/security/advisories/new>

Private vulnerability reporting is enabled on this public repository. Reports
stay private until a fix ships.

Do not open a public issue. Do not include check-in notes, personal event
names, or device backups in a report.

Include the version, your OS and device, reproduction steps, and the impact.

We aim to acknowledge within 72 hours, and to ship a fix or a mitigation plan
within 30 days for confirmed issues. We coordinate disclosure with you and
publish an advisory when a fix ships. Give us 90 days before public
disclosure.

Out of scope: vulnerabilities in iOS, Android, Expo, or third-party libraries;
issues that require an attacker who already controls your device or OS account;
and reminder delivery failures caused by OS battery settings.

## Data handling

- Glimbo collects nothing. No analytics, accounts, device identifiers, or
  check-in content ever leave the device.
- Check-ins, notes, and logged events stay in a local SQLite database.
- Reminders are local notifications scheduled on the device.
- The app makes no network requests to a Glimbo server.
- Crash reports stay on the device and never upload automatically.
- Use full-disk encryption on your device to protect local data at rest.
