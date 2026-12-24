# Quality gates

**Implemented** in `.github/workflows/ci.yml`. Run them from the repository root before every push; CI runs the same commands.

| Gate | Command | Threshold |
| --- | --- | --- |
| Install | `npm ci` | Lockfile current |
| Types | `npm run typecheck` | No errors, strict. The app and `scripts/` are checked separately, because only the scripts may use Node.js |
| Lint | `npm run lint` | No errors or warnings |
| Format | `npm run format:check` | No differences |
| Tests | `npm test -- --coverage` | All pass, 80% of lines and 70% of branches |
| Versions | `npx expo install --check` | Every package matches the Expo SDK |
| Bundle | `npx expo export --platform android --platform ios` | The JavaScript bundles build |
| Secrets | Gitleaks on the full history | No finding. A checked false alarm is listed by its fingerprint and with its reason in `.gitleaksignore` |

The tests also fail if the [review table of the translations](../i18n-review/README.md) is out of date, or if [SCREENS.md](../SCREENS.md) or the pictures in `docs/screens/` do not match the catalogue of the [gallery](DESIGN_SYSTEM.md#gallery-of-the-screens).

A pull request merges only when every job passes on its latest commit.

Native builds do not run on pull requests. Each published release builds the APK on Expo's servers ([releasing](RELEASING.md)). `npx expo-doctor` and `npm audit` are run by hand when dependencies change.

## API types

After a change of the API, in the backend and then here:

```bash
uv run python scripts/export_openapi.py openapi.json
npm run api:types ../backend/openapi.json
```

The contract workflow of the main repository repeats this and fails on a difference. It needs the secret `SUBMODULES_TOKEN`; until that exists, the comparison is done by hand.
