# Contributing

When contributing to this repository, please first discuss the change you
wish to make via issue, email, or any other method with the owners of this
repository before making a change.

Everyone taking part is expected to follow the
[Code of Conduct](CODE_OF_CONDUCT.md).

## Development

1. Fork this repository.

You can fork this repo by clicking the fork button in the top right corner
of this page.

2. Clone the repository.

```bash
git clone https://github.com/KurutoDenzeru/Glimbo.git
cd Glimbo
```

3. Install dependencies using Bun.

```bash
bun install
```

4. Start the Expo dev server.

```bash
bunx expo start
```

Press `i` for iOS, `a` for Android, or `w` for web.

5. After changing `db/schema.ts`, generate a migration.

```bash
bun run db:generate
```

## Commit Convention

Before you create a Pull Request, please check whether your commits comply
with the commit conventions used in this repository.

When you create a commit we kindly ask you to follow the convention
`category(scope): message` in your commit message while using one of the
following categories:

- `feat`: all changes that introduce completely new code or new features
- `fix`: changes that fix a bug (ideally you will additionally reference an
  issue if present)
- `refactor`: any code related change that is not a fix nor a feature
- `docs`: changing existing or creating new documentation (i.e. README)
- `build`: all changes regarding the build of the software, changes to
  dependencies or the addition of new dependencies
- `test`: all changes regarding tests (adding new tests or changing existing
  ones)
- `ci`: all changes regarding the configuration of continuous integration
- `chore`: all changes to the repository that do not fit into any of the
  above categories
- `style`: changes that do not affect the meaning of the code (formatting,
  UI polish)

  e.g. `feat(checkin): add Chip wobble on save`

Keep one module per commit. Never combine unrelated changes. Never add a
`Co-Authored-By` line. Never use `--no-verify`.

If you are interested in the detailed specification you can visit
https://www.conventionalcommits.org/ or check out the
[Angular Commit Message Guidelines](https://github.com/angular/angular/blob/22b96b9/CONTRIBUTING.md#-commit-message-guidelines).

## Pull Requests

- Open pull requests against `main`.
- Use the pull request template in `.github/PULL_REQUEST_TEMPLATE.md`.
- Title format: `category(scope): message`.
- Small, reviewable diffs win over sweeping rewrites.
- Never force push. Never delete branches without confirmation.
- Never add GitHub Actions workflows under `.github/workflows`.
- Commit generated Drizzle migrations in `drizzle/`. Never hand-edit them.
- `bun run db:generate` runs drizzle-kit and bundles SQL with esbuild. Do not import `.sql` files directly.
- Keep `bun.lock` committed.

## Testing

Run the verification block before you push:

```bash
bun run typecheck
bun run test
```

Tests use Jest with `jest-expo` and `@testing-library/react-native`.
See the Expo unit testing guide: <https://docs.expo.dev/develop/unit-testing/>.

Please ensure that the tests are passing when submitting a pull request.
If you're adding new components or features, creating tests would be
appreciated.
