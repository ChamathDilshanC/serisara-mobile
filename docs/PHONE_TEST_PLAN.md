# Phone test plan

For the first test of Serisara on a real Android phone. Sections 1 to 3 build and start the app, section 4 is the list to fill in, section 5 is for problems.

**Status:** prepared, not run. Nobody has built the app with EAS or started it on a phone yet. **Do not commit a copy with your results** if it names people, accounts or addresses.

## 1. Choose a build

| | `preview` | `development` |
| --- | --- | --- |
| For | Quick look at every screen | The real thing with your laptop |
| Needs the laptop while testing | No | Yes, in the same Wi-Fi |
| Data | Mock mode: sample places, invented routes, code `123456` | Local backend and Supabase |
| Plain HTTP | Blocked by Android | Allowed, only in this build |

Start with `preview`. Both have the same app ID, so one replaces the other. After changing from one to the other, **empty its storage** before the first start: Android settings, Apps, Serisara, Storage, Clear storage. Otherwise the new mode starts with the data of the old one.

## 2. Build and install

You need a free [Expo account](https://expo.dev/signup). You do not need Android Studio or a Google Play account. Run everything in the folder of this repository. EAS builds on Expo's servers, so **the source code is uploaded there**.

**Once:**

```powershell
npx eas-cli@latest login
npx eas-cli@latest init
```

`init` creates the project and then stops with a message, because it cannot change `app.config.ts` itself. Add the ID that it shows to `extra` in that file. The ID is not a secret; commit it through a pull request.

```ts
extra: {
  eas: { projectId: '<ID from eas init>' },
  googleMaps: { … },
},
```

**Map key, optional.** Without it the route screen shows a list instead of a map, and tests 21 and 22 do not apply.

1. The first build creates the signing key of the app. Build once without a Maps key, then run `npx eas-cli@latest credentials --platform android` and copy the **SHA1 Fingerprint**.
2. In Google Cloud, enable the Maps SDK for Android and create a key restricted to that API and to Android apps with the package `lk.serisara.app` and this fingerprint.
3. Store it for the builds, and build again:

   ```powershell
   npx eas-cli@latest env:set --name GOOGLE_MAPS_ANDROID_KEY --value <key> --environment development --environment preview --visibility sensitive
   ```

4. For the `development` build, also put it into `.env` on the laptop. **The key must be in both places or in neither:** if only `.env` has it, the app closes when a route opens.

**Build:**

```powershell
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile development
```

Answer yes when it offers to create a keystore. At the end you get a QR code and a link. Open it on the phone, download the APK and allow the browser to install unknown apps. Play Protect may warn, because the app does not come from the store.

A `development` build must be repeated only after a change of `app.config.ts`, `eas.json` or a package with native code. Changes of the app's own code load from the laptop.

## 3. Start the development build

1. Start the backend as described in [testing with a phone](https://github.com/ChamathDilshanC/serisara-backend/blob/main/docs/PHONE_TESTING.md): IP address with `ipconfig`, firewall, check from the phone's browser.
2. Set `.env` here to live mode with that IP address. `EXPO_PUBLIC_API_URL` ends with the port, **without `/v1`**:

   ```text
   EXPO_PUBLIC_API_MODE=live
   EXPO_PUBLIC_API_URL=http://192.168.1.20:8000
   EXPO_PUBLIC_SUPABASE_URL=http://192.168.1.20:55321
   EXPO_PUBLIC_SUPABASE_ANON_KEY=<publishable key>
   ```

3. Run `npx expo start --clear` and scan the QR code with the phone's camera, or open the app and choose the server. After every change of `.env`, start it again with `--clear`.

## 4. Tests

Write **Pass**, **Fail** or **–** (not applicable) into the last columns. "Mock" is the `preview` build, "Live" the `development` build.

- **G** needs a real Google key in the backend when tested live. **These calls count towards your bill**, so set the quotas first.
- **M** needs the Maps key from section 2.

Phone and Android version: ________  App version (Profile, About): ________  Date: ________

| # | Test | Expected | Mock | Live |
| --- | --- | --- | --- | --- |
| | **Install and first start** | | | |
| 1 | Install the APK and open the app | Icon and name "Serisara" are right. The development build first asks for a server, then loads. "Welcome 👋", no sign-in needed | | |
| 2 | Open Profile, About | Version 0.1.0. The mock build adds "demo mode" | | |
| 3 | Open Terms of Use and Privacy Policy there | Live: both open and are marked as drafts. Mock: a note says that the demo has no server | | |
| | **Location** | | | |
| 4 | Home: tap "Use my location", choose **Don't allow** | No crash. "Showing places around Kandy." Places are still shown | | |
| 5 | Tap it again and refuse again, then look at the button | It becomes "Allow location in settings" and opens the settings | | |
| 6 | Allow the location there and go back to the app | Places near you with distances. Outside Sri Lanka: a note, and places around Kandy | | |
| | **Sign-in** | | | |
| 7 | Profile, Sign in: enter your email, tap "Send code" | The code screen names your address. Live: the code is in the inbox on the laptop, <http://127.0.0.1:55324>. Mock: `123456` | | |
| 8 | Enter a wrong code | "This code is wrong or too old." You can try again | | |
| 9 | Enter the right code | Signed in. Profile shows your address | | |
| 10 | Close the app completely and open it again | Still signed in | | |
| | **Home and places** | | | |
| 11 | Home: swipe the large cards sideways | Smooth, one card after another, photos or a calm placeholder | | |
| 12 | Tap Popular, Nearby, Hidden gems and Latest | The title and the places change | | |
| 13 | Tap the heart on two places, open Saved | Both are listed. A second tap on a heart removes the place | | |
| 14 | Open a place, tap Overview, Details and Tips | Texts and facts are there, or a sentence says that there are none. The back button and the back gesture work | | |
| | **Search** | | | |
| 15 | Search for "Ella" | Places of Serisara. With **G** also "More places" from Google, with the Google Maps credit | | |
| 16 | Open the filters, choose a category and a distance, "Show places" | Only matching places. Reset shows all again | | |
| | **Trip and route** | | | |
| 17 | Trips, "Plan a trip": add at least 3 stops | Numbered, first "Start", last "Destination" | | |
| 18 | Hold the handle of a stop and drag it | It follows the finger and stays at the new position | | |
| 19 | Tap a stop, set a stay of 1 h, then switch on "Best order" | The stay is shown. Start and destination stay where they are | | |
| 20 | Tap "Show route" (**G**) | One card with time and distance, and below it the arrival times with the stay added. Google offers no alternatives for a trip with stops in between | | |
| 21 | Look at the map (**G**, **M**) | Map with numbered stops, the whole route visible | | |
| 22 | Open a place, tap "Directions" (**G**, and **M** for the lines) | Usually several cards, such as "Fastest". Another card changes the arrival time. On the map, the chosen route is green, orange or red with a legend below, and the others are grey. A tap on a grey line chooses it | | |
| 23 | Tap "Open in Google Maps" | Google Maps opens with the same stops in the same order | | |
| 24 | Save the trip with a name, close the app, open it again | The trip is under Trips with the right number of stops, and its route can be shown again | | |
| | **Without a connection** | | | |
| 25 | Saved, "Offline guides": download one | Progress, then "On this device" | | |
| 26 | Switch on airplane mode, close the app and open it again | A line says that there is no connection. The guide, its places and saved trips open | | |
| 27 | Still offline: tap a heart, then switch the connection on | The heart stays. Live: it is still there after signing out and in again | | |
| | **Languages** | | | |
| 28 | Profile, Language: Sinhala | All texts change at once, no letters are cut off | | |
| 29 | The same with Tamil. Look at Home, the trip planner and the sign-in | Long words break into a new line, buttons stay readable | | |
| | **Accessibility** | | | |
| 30 | Android settings: largest font size. Look at Home, a place, the trip planner | Nothing overlaps, everything can be reached by scrolling | | |
| 31 | Switch on TalkBack. Go through Home, a place and the trip planner with swipes to the right | Every button is read with a useful name, in a sensible order. Hearts say whether the place is saved | | |
| 32 | With TalkBack: go to the handle of a stop and swipe up or down | The stop moves by one place and the new position is read aloud | | |
| | **Leaving** | | | |
| 33 | Profile, Sign out | Saved and Trips ask you to sign in. No data of the account is visible | | |
| 34 | Sign in again: Profile, Settings, "Delete account". Use an account only for this test | The page lists what is deleted, asks for a code, then asks once more | | |
| 35 | Confirm | "Your account is deleted". After a restart you are a guest, and the guide is gone. Live: signing in with the same address gives an empty account | | |

For TalkBack: Settings, Accessibility, TalkBack. Double tap to press a button. Hold both volume keys to switch it off, if that shortcut is set.

## 5. Report a problem

Open an [issue](https://github.com/ChamathDilshanC/serisara-mobile/issues/new) with:

```text
Test number:
App version (Profile, About):
Build: preview or development
Phone, Android version, language, font size:
Steps: 1. … 2. … 3. …
Expected:
What happened:
Request number, if the message shows one:
```

Add a screenshot (power and volume down) or a screen recording. **Cover your email address, codes and your exact position first.**

| Problem | Usual reason |
| --- | --- |
| "No connection" everywhere, but the phone's browser opens the API | `.env` has another address, or Metro was not restarted with `--clear` |
| The browser does not open it either | Other Wi-Fi, firewall, or the laptop has a new address |
| "There was a problem loading the project" | Metro is not running, or port 8081 is blocked |
| No places in live mode | The sample places are not published in the local database |
| The app closes when a route opens | The Maps key is in `.env`, but not in the build |
| The map stays grey | The fingerprint, package or API of the key does not match |
