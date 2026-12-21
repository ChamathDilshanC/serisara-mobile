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

**Short description** (80 characters at most, this has 69):

```text
Plan trips through Sri Lanka with many stops, arrival times and tips.
```

**Full description** (4,000 characters at most):

```text
Serisara helps you discover Sri Lanka and plan trips with several stops.

DISCOVER
• Temples, waterfalls, viewpoints, beaches and quiet places near you
• Explore any town within 5 to 50 kilometres
• Facts, photos and tips for each place
• The weather there, for today and the next days
• Choose when your trip starts and see the weather at every stop

PLAN
• Up to 10 stops, sorted by hand or in the best order
• Distances and estimated travel and arrival times
• For cars, two-wheelers, bicycles and walking
• Continue in Google Maps or Waze, with map and live traffic

TAKE IT WITH YOU
• Guides for whole regions that work without a connection
• Saved trips and places on all your devices
• English, Sinhala and Tamil

Serisara is free. It has no advertisements and no purchases. You can look around without an account. Searching all of Sri Lanka, all places in Explore, routes, offline guides and saving need a free account with your email address.

Routes need an internet connection. Travel times are estimates without live traffic. Please follow road signs and local rules, and do not use the app while driving.

Places and routes: Geoapify, © OpenStreetMap contributors. Weather: MET Norway, CC BY 4.0, adapted.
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
| Precise location | Yes | Optional | App functionality | The position is rounded to about 100 metres, also for Explore. Google Play calls every area below 3 square kilometres precise. For the weather, the middle of an area of about 5 kilometres |
| Approximate location | Yes | Optional | App functionality | About 11 kilometres for search suggestions |
| In-app search history | Yes, processed for the moment only | Optional | App functionality | Words go to Geoapify through our server. The answers are kept for up to 7 days, without the account. Recent searches stay on the phone |
| App interactions | Yes | Optional | App functionality, fraud prevention and security | Number, kind and time of map requests, for the daily limits |
| Other user-generated content | Yes | Optional | App functionality | Names of trips and stops |
| Other actions | Yes | Optional | App functionality | Saved places |
| Crash logs, diagnostics, device or other IDs | No | – | – | The app contains no map and no other library that sends them. This changes once the keys of Sentry or PostHog are set |

- **Shared data:** Supabase, Vercel, Upstash and Geoapify process data for us, and MET Norway gets the middle of an area of about 5 kilometres without anything about the user, which the form does not call sharing. Geoapify gets search words, a rough area and the stops of a route, but not who asks. Whether it counts as such a service is an **Open Question** for the owner; the careful answer is to declare location and search words as shared. Links open Google Maps or Waze only after a tap and carry the coordinates of the stops.
- **Change the answers** before a key for Sentry or PostHog is set, before push notifications, and before reviews or photos can be added in the app.

## App Store: privacy labels

The same facts: email address, name, user ID, precise location, search history, product interaction and other user content. All are linked to the account. None is used for tracking.

## Still needed

| Item | State |
| --- | --- |
| Screenshots of the real app on a phone | Open. Those in [design/screenshots](design/screenshots) come from a browser and must not be used, because stores want the app as it is |
| Feature graphic, icon in store sizes | Open |
| Android permissions | Open. The template of Expo asks for three that the app does not use: drawing over other apps, and reading and writing shared storage up to Android 12. Remove them and test the result on a phone before submitting |
| Age rating and target age | Open. It must match the age limit in the privacy policy |
| Test account for the reviewers | Open. The code arrives by email, so reviewers need an address that they can read |
| Sinhala and Tamil texts | Open |
