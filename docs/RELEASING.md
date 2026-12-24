# Releasing

**Implemented** in [`.github/workflows/apk.yml`](../.github/workflows/apk.yml). **Not run yet**: it needs the one-time setup below.

A release is a version of the app with a tag `vX.Y.Z` and the notes of its changelog section. Publishing it starts the APK workflow, which:

1. checks that the tag matches `version` in `app.config.ts`,
2. builds the `preview` profile of `eas.json` on Expo's servers (EAS), signed with the key that Expo keeps,
3. attaches `serisara.apk` to the release here and to the release `app-vX.Y.Z` of the public main repository.

This repository is private, so only people with access see its releases. Everyone else downloads the newest app from the main repository:

<https://github.com/ChamathDilshanC/serisara/releases/latest/download/serisara.apk>

The link works once the first APK is there. Publish a release only when the maintainer asks: each one puts an app on a public page.

## What the APK is

The `preview` profile runs in mock mode: sample places, invented routes and the sign-in code 123456. It needs no account and no server of ours. It is not a store build, so Play Protect may warn. A build for real users needs the hosted backend and a profile in live mode (**Open Question**).

Android installs a new APK over the old one only if both carry the same signature and the new `versionCode` is not lower. Expo keeps the key, so the signature stays. `app.config.ts` sets no `android.versionCode`, so every build has 1; set it before the first store build.

## One-time setup

1. **Expo project.** Follow "Once" in section 2 of the [phone test plan](PHONE_TEST_PLAN.md#2-build-and-install): log in, `init`, and add the project ID to `app.config.ts` through a pull request.
2. **Signing key.** Build the `preview` profile once by hand, as in the same section, and answer yes when it offers to create a keystore. A build in CI cannot answer that question.
3. **Secrets** of this repository: Settings, Secrets and variables, Actions. Or `gh secret set <NAME> --repo ChamathDilshanC/serisara-mobile`, which asks for the value. Never paste a value into an issue, a commit or a chat.

| Secret | What | Where to make it |
| --- | --- | --- |
| `EXPO_TOKEN` | Access token of the Expo account | expo.dev, Account settings, Access tokens |
| `PUBLIC_RELEASE_TOKEN` | Fine-grained GitHub token. Repository access: only `serisara`. Permission: Contents, read and write | GitHub, Settings, Developer settings, Fine-grained personal access tokens |

Give the GitHub token an expiry date and renew it; once it has expired, the last step of the workflow fails. Without both secrets the workflow skips the build with a warning.

## Make a release

1. On a branch `chore/release-X.Y.Z`: set the version in `app.config.ts` and `package.json` (`npm version X.Y.Z --no-git-tag-version` also updates the lockfile), and move the entries under `[Unreleased]` in the [changelog](../CHANGELOG.md) to `## [X.Y.Z] - YYYY-MM-DD`. Merge it.
2. Publish the release on the merge commit, with that changelog section as notes:

   ```bash
   gh release create vX.Y.Z --target main --title "X.Y.Z" --notes-file notes.md
   ```

3. Follow the APK workflow under Actions. It waits for Expo, whose free plan queues builds and allows a limited number each month.

## Attach an APK to an existing release

Actions, APK, Run workflow, with the tag. Or:

```bash
gh workflow run apk.yml --repo ChamathDilshanC/serisara-mobile -f tag=v0.1.0
```

It builds again and replaces the APK of that release in both repositories.
