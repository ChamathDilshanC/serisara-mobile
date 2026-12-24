# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Nothing has been released yet.

## [Unreleased]

### Added

- A workflow that builds the APK of the `preview` profile on Expo's servers for every published release, and attaches it to the release and to a public release of the main repository, where anyone can download it. It needs the secrets `EXPO_TOKEN` and `PUBLIC_RELEASE_TOKEN` and skips the build without them; see [releasing](docs/RELEASING.md).
- A gallery of every screen, [SCREENS.md](SCREENS.md): 28 pictures in `docs/screens/`, each with the screen in a tilted phone and its name and what it does below. `npm run screens` makes them again from the browser build in mock mode, with Playwright and sharp as new development packages.
- Photos of the popular places from Wikimedia Commons, with the name of the author and the licence on every photo and a link to the page of the file. They need the new `photo` field of the backend.
- Build profiles for a first test on an Android phone (`eas.json`): `preview` in mock mode and `development` for a laptop in the same network, which alone may use plain HTTP. With a test plan to fill in.
- Repository created with one bootstrap commit made directly on `main` (`chore: initialize repository`), because an empty repository has no branch to open a pull request against. Every later change goes through a task branch and pull request.
- Governance, architecture, design system, and testing and quality documents.
- Expo SDK 58 project with strict TypeScript, Expo Router, NativeWind 4, design tokens, fonts, validated configuration, tests and CI.
- Typed API client with problem-details errors and time limit, TanStack Query settings, and a mock mode that answers from fixtures.
- Shared components: search bar, chips, place card, glass panel, buttons, tab bar, loading, empty and error states.
- Home screen with bottom tabs: places around the user or Kandy, filters, favourites, location permission after a tap, and texts in English, Sinhala and Tamil.
- Place details with facts, tips and distance, a screen for places of the map provider with the required credits, and the in-memory trip draft.
- Search in our own places and in those of the map provider, with recent searches on the device and filters for category and distance.
- Trip planner with up to 10 stops sorted by dragging, best order, routes with estimated arrival times, and links to Google Maps and Waze.
- Sign-in with a code by email or with Google through Supabase, session in SecureStore that survives a start without a connection, profile with a name, and invitations to sign in on the Trips, Saved and Profile tabs.
- Saved places and trips that work without a connection and are uploaded later, offline guides with places, tips and photos, and a line that shows a missing connection. Mock mode refuses guests where the API does.
- Choice between English, Sinhala and Tamil on the Profile tab, a screen for crashes, error reports (Sentry) and anonymous statistics (PostHog) that are off without keys, and corrections for screen readers, large text and small screens.
- Review kit for native speakers of Sinhala and Tamil: a table of all texts with screen, context and limits, a guide with pictures, and a strict import.
- Links to the terms of use and the privacy policy at sign-in and under Profile, About, which also shows the version. Draft of the store listing.
- Deleting the account under Profile, Settings, with a code by email and a last question. It also empties the device.
- The weather on the screen of a place, from MET Norway through our API: now, 24 hours, up to 7 days, rain, wind, humidity, UV index, sunrise and sunset, with animated icons from Meteocons. Needs a new native build because of `lottie-react-native`.
- The tab Explore: places around the user or a chosen town, within 5 to 50 km, by kind, sorted by distance, best known or hidden gems, with the weather at each place. The last answer stays without a connection.
- Adding a place from Explore to the planned trip, a new one or a saved one.
- A start time for trips: now, or a day and time within the next nine days. Arrival times count from it, and it is saved with the trip.
- The weather at each stop of a route at the time of arrival.
- An intro of three pages at the first start, with moving pictures that stand still with reduced motion: places around you, planning a trip and driving it with Google Maps, then weather, offline trips and the choice of language. Skip or "Get started" lead to sign-in. Profile, Settings shows it again.

### Changed

- The colours of the brand palette chosen on 2026-12-23 (`#1B4EF5`, `#3874FF`, `#5996FF`, `#F4CEFF`) on white: white screens with cool blue containers, buttons and links in `#1D6FF4` (the `#2373F4` asked for gives white text only 4.35:1, below WCAG AA), chosen chips and the navigation indicator in blossom pink, and the sunny sky in the deep blue. Sheets, sign-in and the intro are white as well, because blue text reaches 4.5:1 only on white.
- Smaller text: titles 24, headings 18, body and buttons 15, captions 13.
- Popular places on the home screen are morphing cards, after the reading-morph-card of 21st.dev: at rest the photo fills the card with name, district and kind, the photo credit, the rating, the time of a visit and the distance; a tap turns it into an article with a photo frame, all photos of the place, the heart, a description and a "Details" button. The row moves by itself and stops on touch, while a card is open, off screen, and with reduced motion or a screen reader.
- Trips: "Plan a trip" sits centred at the bottom, within reach of the thumb, instead of under the title. The planner keeps "Show route" in a bar at the bottom. On Explore, the question of where to explore is centred.

- Material 3 look with React Native Paper, chosen on 2026-12-23 in place of the frosted glass: colour roles made from the brand blue, flat tonal surfaces, outlined text fields, pill buttons with a ripple, chips with a check mark, a navigation bar with a tonal indicator, cards with the photo on top and the text below, and the weather in flat colours instead of gradients. Headings use Plus Jakarta Sans instead of Montserrat; Inter and the Noto fonts stay. The logo keeps its Montserrat outlines.
- The patch releases of Expo SDK 58 that `npx expo install --check` asks for: `expo`, `expo-linking`, `expo-router`, `expo-splash-screen`, `expo-sqlite` and `jest-expo`.
- New fonts, all under the SIL Open Font License and bundled with the app: Montserrat for titles and the name in the logo, Inter for everything else, Noto Sans Sinhala and Noto Sans Tamil for the whole app in Sinhala and Tamil. The font Company is removed. Only the weights in use are bundled, where before every weight of Inter was.
- Shared components in the new look: frosted glass in three tones (on photos, on light backgrounds, on the skies), a pale sky behind the screens, the skies of the weather that fade into each other, pill buttons, a frosted search bar and tab bar with the names of the tabs, lighter chips and fields. Android draws the glass without blur, which keeps it fast on mid-range phones.
- Screens in the new look. The home screen names the place and shows its weather as a card with the sky of the weather. The weather opens as a full screen under that sky. On the screen of a place the photo fills the width under the status bar, and a sheet with the name and the distance overlaps it. The other screens have the pale sky behind them, and their lists and panels are frosted glass. The tab bar gives long Tamil names more room.
- Sign-in in the new look: "Welcome, traveller" on the bluer sky with the road of the logo behind it, the form on frosted glass. The code of the email has one box per digit: it moves on while typing, takes a pasted code, is offered by the phone, shakes once at a wrong code and turns green when it is accepted. Deleting the account uses the same boxes. "Send a new code" is a quiet text button that counts down first.
- New design tokens: a cooler grey for secondary text, a blue for links and actions, frosted glass, the skies of the weather, a type size for large numbers and softer shadows. Contrast is checked by tests, also for white text on every sky.
- New logo: app icon, Android adaptive and themed icon, start screen, favicon, sign-in and Profile, About. Headings use the font Company instead of Poppins. The icons and the start screen need a new native build.
- "Navigate to …" shows a preview in Google Maps, where the user chooses a route and starts, instead of starting at once. The route screen says that Google Maps may show only one route for a trip with stops in between.
- Places and routes come from Geoapify and OpenStreetMap instead of Google, with both credits as links. The app needs the new API of the backend and does not work with the earlier one.
- Search shows our own places of the whole island first, by their names in English, Sinhala and Tamil. It asks from three letters on, after half a second without typing. If a Sinhala or Tamil search finds nothing, it suggests the English name.
- A stop is saved with its name and position, so saved trips can be read and changed without a connection.
- The map and the navigation are in Google Maps, opened by links that need no key: the whole trip, parts of a long trip, or one stop after the other. The links carry coordinates only, no longer place IDs.
- Travel times are requested without live traffic and labelled "Estimate without live traffic". The app shows one route; other routes are in Google Maps.

### Removed

- The component `PlaceCard`, replaced by `MorphCard`.
- The libraries `expo-blur` and `@expo-google-fonts/montserrat`, the frosted glass and the gradients of the skies.
- The link from a found place to its page in Google Maps, and the credit "Google Maps".
- The Google map inside the app with its traffic colours, the library `react-native-maps`, and the settings `GOOGLE_MAPS_ANDROID_KEY` and `GOOGLE_MAPS_IOS_KEY`. This needs a new native build.

### Fixed

- The grey loading shapes, which had become invisible in browsers with the change against the Reanimated warnings.
- The flood of Reanimated warnings "Writing to `value` during component render" in development. The grey loading shapes caused it.
- Links to Google Maps on an iPhone, where iOS refused the web link. The app of Google Maps is opened first, then the web link, then Apple Maps. If nothing opens, a text says so, also for Waze, the credits and the legal pages.
- A daily limit is explained instead of counting down thousands of seconds.
