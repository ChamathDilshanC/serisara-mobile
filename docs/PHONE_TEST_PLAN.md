# Phone test plan

For the first test of Serisara on a real Android phone. Sections 1 to 3 build and start the app, section 4 is the list to fill in, section 5 is for problems.

**Status:** the list has not been worked through yet. A development build ran on an iPhone in December 2026, where links to Google Maps failed; tests 21 to 21c check the fix. **Do not commit a copy with your results** if it names people, accounts or addresses.

## 1. Choose a build

| | `preview` | `development` |
| --- | --- | --- |
| For | Quick look at every screen | The real thing with your laptop |
| Needs the laptop while testing | No | Yes, in the same Wi-Fi |
| Data | Mock mode: sample places, invented routes, code `123456` | Local backend and Supabase |
| Plain HTTP | Blocked by Android | Allowed, only in this build |

Start with `preview`. Both have the same app ID, so one replaces the other. After changing from one to the other, **empty its storage** before the first start: Android settings, Apps, Serisara, Storage, Clear storage. Otherwise the new mode starts with the data of the old one.

## 2. Build and install

For `preview` you can skip this section once a release has an APK: download [serisara.apk](https://github.com/ChamathDilshanC/serisara/releases/latest/download/serisara.apk) on the phone ([releasing](RELEASING.md)).

You need a free [Expo account](https://expo.dev/signup). You do not need Android Studio or a Google Play account. Run everything in the folder of this repository. EAS builds on Expo's servers, so **the source code is uploaded there**.

**Once:**

```powershell
npx eas-cli@latest login
npx eas-cli@latest init
```

`init` creates the project and then stops with a message, because it cannot change `app.config.ts` itself. Add the ID that it shows to that file, below `experiments`. The ID is not a secret; commit it through a pull request.

```ts
extra: {
  eas: { projectId: '<ID from eas init>' },
},
```

**Build:**

```powershell
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile development
```

Answer yes when it offers to create a keystore. At the end you get a QR code and a link. Open it on the phone, download the APK and allow the browser to install unknown apps. Play Protect may warn, because the app does not come from the store.

A `development` build must be repeated only after a change of `app.config.ts`, `eas.json` or a package with native code. Changes of the app's own code load from the laptop. Builds from before the weather do not contain the library of its animations: make a new one.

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

- **G** needs a Geoapify key in the backend when tested live. The free plan has 3,000 credits a day and no bill; a search costs 1 and a route about 1 per stop.

Phone and Android version: ________  App version (Profile, About): ________  Date: ________

| # | Test | Expected | Mock | Live |
| --- | --- | --- | --- | --- |
| | **Install and first start** | | | |
| 1 | Install the APK and open the app | Icon (white S with a red dot on black), start screen and name "Serisara" are right. The development build first asks for a server, then loads. "Welcome 👋", no sign-in needed | | |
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
| 14a | Open a place and look at the weather | An icon that moves, temperature, sky, high and low, and the links "MET Norway" and "CC BY 4.0" | | |
| 14b | Tap the weather and scroll through the panel | Now, 24 hours, facts, up to 7 days. The times are those of Sri Lanka | | |
| 14c | Switch on Reduce Motion (iPhone: Settings, Accessibility, Motion. Android: Accessibility, remove animations), open the place again | The weather icon is a still picture | | |
| | **Search** | | | |
| 15 | Search for "Ella" | Places of Serisara. Below them "More places" (**G**), with the links "Powered by Geoapify" and "© OpenStreetMap contributors" | | |
| 15a | Search for "ඇල්ල" and for "மகாநுவர" | The first finds places of Serisara. If nothing at all is found, the text suggests the English name | | |
| 15b | Tap one of "More places" (**G**), add it to the trip, save the trip and open it in flight mode | Its name is there. "Show route" explains that there is no connection | | |
| 16 | Open the filters, choose a category and a distance, "Show places" | Only matching places. Reset shows all again | | |
| | **Explore** | | | |
| 16a | Open Explore, the second tab, without having allowed the location | It asks for an area. Nothing is searched before | | |
| 16b | "Choose a town or place", search for "Ella", tap it (**G**) | Places around Ella: ours first, then others, each with distance and weather. The weather of Ella above them | | |
| 16c | Tap the distances and kinds quickly one after another | The marked choice changes at once without jumps, and only the last choice loads | | |
| 16d | Tap Best known and Hidden gems | The order changes at once, ours stay in front | | |
| 16e | Tap the plus of a place: New trip, then the plus of another: the planned trip | A sentence confirms it. "Open trip" shows both | | |
| 16f | Save that trip, tap the plus of a third place and choose the saved trip | The planner opens the saved trip with the place at its end. "Save changes" keeps it | | |
| 16g | "Open this area in Google Maps" at the end of the list | The map around the area. Write down which app opened and whether the area fits | | |
| 16h | Airplane mode, open Explore | "No connection. Saved at …" and the last places with their weather. No distance and no kind can be chosen | | |
| 16i | Signed out: open Explore | Our places only, and "See more places" leads to the sign-in | | |
| | **Trip and route** | | | |
| 17 | Trips, "Plan a trip": add at least 3 stops | Numbered, first "Start", last "Destination" | | |
| 18 | Hold the handle of a stop and drag it | It follows the finger and stays at the new position | | |
| 19 | Tap a stop, set a stay of 1 h, then switch on "Best order" | The stay is shown. Start and destination stay where they are | | |
| 20 | Tap "Show route" (**G**) | Time and distance with "Estimate without live traffic", and below them the arrival times with the stay added. There is no map in the app | | |
| 20a | Look at the stops of that route (**G**) | Each shows the weather at its arrival time. Below them "MET Norway" and "CC BY 4.0" | | |
| 20b | Go back, tap "Start time", choose a day, an hour and minutes, then "Show route" (**G**) | The first stop has the chosen day and time, the others follow. The weather is that of this day | | |
| 20c | Tap "Start time" and "Today" | Hours that have passed are pale and cannot be tapped | | |
| 20d | Choose the last day of the list and 23:45, then "Show route" (**G**) | Every stop has its weather, or a sentence says that some have no forecast. Write down which | | |
| 21 | Tap "Navigate to …" | Google Maps shows a preview from where you are, with more than one route if there are any. Tap a grey route, then Start | | |
| 21a | Go back to Serisara and tap the button again | It names the following stop. The arrow beside it skips a stop | | |
| 21b | Trip with 3 stops: "Open in Google Maps" | All stops are there. Write down how many routes it offers. One is expected | | |
| 21c | iPhone: delete the app of Google Maps and tap "Open in Google Maps" | The browser shows the trip. Without a browser, Apple Maps does (iOS 18.4 or later). If nothing opens, a text says so | | |
| 22 | Open a place, tap "Directions" (**G**), then "Open in Google Maps" | The route starts at "My location". Google Maps starts where the phone is, and calls it "Your location" | | |
| 23 | Open the route of a trip with 10 stops in Google Maps, then its parts "Stops 1–5", "Stops 5–9" and "Stops 9–10" | The app of Google Maps has all stops in the same order. Each part starts where the one before ends. Repeat with a motorbike | | |
| 24 | Save the trip with a name and a start time, close the app, open it again | The trip is under Trips with the right number of stops and its start time, and its route can be shown again | | |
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
| "This could not be opened" | No link was accepted. Install Google Maps, or check that a browser is installed and not blocked under Settings, Screen Time |
| Google Maps opens in the browser and stops are missing | The app of Google Maps is not installed or not allowed to open links. Use the parts |
