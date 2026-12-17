# Store listing

Draft for Google Play and the App Store. **Proposed:** nothing has been submitted, and the owner decides about every answer. Limits and rules were read in the [Play Console Help](https://support.google.com/googleplay/android-developer/answer/9859152) on 2026-12-17.

## Basics

| Field | Value |
| --- | --- |
| Name (30 characters at most) | Serisara |
| Category | Travel & Local (Google Play), Travel (App Store) |
| Price | Free |
| Advertisements | No |
| In-app purchases, subscriptions | No |
| Package name, bundle identifier | `lk.serisara.app` |
| Privacy policy | `https://<api-host>/legal/privacy` |
| Account deletion link | `https://<api-host>/account/delete` |
| Support email | `<CONTACT_EMAIL>` |

`<api-host>` exists after the first deployment. The privacy policy is a draft until the owner reviewed it; a listing must not link to a draft.

## English text

**Short description** (80 characters at most, this has 68):

```text
Plan trips through Sri Lanka with many stops, live traffic and tips.
```

**Full description** (4,000 characters at most):

```text
Serisara helps you discover Sri Lanka and plan trips with several stops.

DISCOVER
• Temples, waterfalls, viewpoints, beaches and quiet places near you
• Facts, photos and tips for each place

PLAN
• Up to 10 stops, sorted by hand or in the best order
• Routes with live traffic, travel times and arrival times
• For cars, two-wheelers, bicycles and walking
• Continue in Google Maps or Waze

TAKE IT WITH YOU
• Guides for whole regions that work without a connection
• Saved trips and places on all your devices
• English, Sinhala and Tamil

Serisara is free. It has no advertisements and no purchases. You can look around without an account. Google search, routes, offline guides and saving need a free account with your email address.

Routes and maps need an internet connection. Travel times are estimates. Please follow road signs and local rules, and do not use the app while driving.
```

The Sinhala and Tamil versions are written after the native review of the app's own texts, so that both use the same words.

## Google Play: Data safety

Draft from the [privacy policy](https://github.com/ChamathDilshanC/serisara-backend/blob/main/legal/privacy.md) and the code. Definitions: [Data safety form](https://support.google.com/googleplay/android-developer/answer/10787469), read on 2026-12-17.

| Question | Answer |
| --- | --- |
| Does the app collect or share user data? | Yes |
| Is all data encrypted in transit? | Yes |
| Can users ask for deletion? | Yes, in the app and with the link above |

| Data type | Collected | Required? | Purpose | Reason |
| --- | --- | --- | --- | --- |
| Email address | Yes | Optional | Account management | Sign-in |
| Name | Yes | Optional | App functionality | Typed by the user, or from Google sign-in, which also sends a profile picture |
| User IDs | Yes | Optional | Account management, app functionality | Account number |
| Precise location | Yes | Optional | App functionality | The position is rounded to about 100 metres. Google Play calls every area below 3 square kilometres precise |
| Approximate location | Yes | Optional | App functionality | About 1 kilometre for search suggestions |
| In-app search history | Yes, processed for the moment only | Optional | App functionality | Words go to Google through our server and are not stored there. Recent searches stay on the phone |
| App interactions | Yes | Optional | App functionality, fraud prevention and security | Number, kind and time of map requests, for the daily limits |
| Other user-generated content | Yes | Optional | App functionality | Names of trips and stops |
| Other actions | Yes | Optional | App functionality | Saved places |
| Crash logs, diagnostics, device or other IDs | Yes | Required | App functionality, analytics | The Google map inside the app does this, see below. Sentry and PostHog would add to it once their keys are set |

- **Map inside the app:** Google's [disclosure for the Maps SDK for Android](https://developers.google.com/maps/documentation/android-sdk/play-data-disclosure) (read on 2026-12-17) lists device metadata, crash traces, the IP address, an identifier of its own and, depending on use, movements of the map. Read it again before every submission.
- **Shared data:** Supabase, Vercel and Upstash process data for us, which the form does not call sharing. Whether the data that goes to Google Maps counts as sharing is an **Open Question** for the owner; the careful answer is yes for location, search words and the data of the map.
- **Change the answers** before a key for Sentry or PostHog is set, before push notifications, and before reviews or photos can be added in the app.

## App Store: privacy labels

The same facts: email address, name, user ID, precise location, search history, product interaction, other user content, and crash and other diagnostic data. All are linked to the account except the last two. None is used for tracking.

## Still needed

| Item | State |
| --- | --- |
| Screenshots of the real app on a phone | Open. Those in [design/screenshots](design/screenshots) come from a browser and must not be used, because stores want the app as it is |
| Feature graphic, icon in store sizes | Open |
| Android permissions | Open. The template of Expo asks for three that the app does not use: drawing over other apps, and reading and writing shared storage up to Android 12. Remove them and test the result on a phone before submitting |
| Age rating and target age | Open. It must match the age limit in the privacy policy |
| Test account for the reviewers | Open. The code arrives by email, so reviewers need an address that they can read |
| Sinhala and Tamil texts | Open |
