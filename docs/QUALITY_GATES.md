# Quality gates

**Implemented** in `.github/workflows/ci.yml`. Run them from the repository root before every push; CI runs the same commands.

| Gate | Command | Threshold |
| --- | --- | --- |
| Install | `npm ci` | Lockfile current |
| Types | `npm run typecheck` | No errors, strict |
| Lint | `npm run lint` | No errors or warnings |
| Format | `npm run format:check` | No differences |
| Tests | `npm test -- --coverage` | All pass, 80% of lines and 70% of branches |
| Versions | `npx expo install --check` | Every package matches the Expo SDK |
| Bundle | `npx expo export --platform android --platform ios` | The JavaScript bundles build |
| Secrets | Gitleaks on the full history | No finding |

A pull request merges only when every job passes on its latest commit.

Native builds do not run in CI. `npx expo-doctor` and `npm audit` are run by hand when dependencies change.
