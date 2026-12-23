# Mobile architecture

How the app is built. The status of each part is in the [README](../README.md#status).

## Overview

```mermaid
flowchart TD
  subgraph app["App"]
    screens["app/ - routes"] --> features["src/features/* - hooks, logic, components"]
    features --> ui["src/components/ui"]
    features --> query["TanStack Query - server data, in memory"]
    features --> stores["Zustand - trip draft, filters, settings"]
    query --> client["src/lib/api - typed client"]
    features --> offline["src/lib/offline - SQLite, photo files, outbox"]
  end
  client -- "Bearer token, /v1" --> api["Serisara API"]
  client -. "mock mode" .-> fixtures["Fixtures"]
  features -- "sign-in, profile, favourites" --> supabase["Supabase under row level security"]
  features -- "link with coordinates" --> nav["Google Maps or Waze"]
```

The app never calls the map provider itself. The API does, so that keys, limits and cost stay on the server.

## Layers

| Layer | Rule |
| --- | --- |
| Routes | Compose features and read parameters |
| Features | One folder per area with a public `index.ts`. Hooks wrap TanStack Query and own their keys |
| UI components | Know tokens and props, never data sources |
| Library | One module per outside system |

## State

| State | Home | Survives a restart |
| --- | --- | --- |
| Server data | TanStack Query | No |
| Trip being edited, filters | Zustand | No |
| Language, recent own searches | Key-value storage | Yes |
| Session | Supabase client with SecureStore | Yes |
| Guide packs, stops of saved trips, outbox | SQLite | Yes |
| Photos of guide packs | App files | Yes |

The query cache is not persisted. What has to survive a restart is in SQLite.

## Places of the map provider

Places outside our own collection and all routes come from Geoapify, whose data is mostly from OpenStreetMap. Unlike Google, both allow storing them. The backend's ADR 0004 has the sources.

| Content | On the device |
| --- | --- |
| Name and position of a stop in a saved trip | Yes |
| Suggestions, details of a found place | In memory, until the app closes |
| Places of the last answer of Explore | Yes, until the next answer or signing out |
| Routes and times | While the route screen is open. Arrival times count from the moment of the request |

`MapCredit` shows "Powered by Geoapify" and "© OpenStreetMap contributors" as links, below suggestions, on the screen of a found place, on a saved trip with such stops, on the route screen, and in Explore. The free plan and the licence of the data require both.

## Weather

The forecast is from MET Norway and comes from our own API, also for guests. The backend's ADR 0005 has the reasons and limits.

- The app sends the middle of an area of about 5 kilometres, which is also the grid of the forecast. Places in the same area share one request, and the server does not learn the exact position.
- An answer is kept in memory and asked for again after 15 minutes. "Now" is the forecast for the current hour, not a measurement, so the panel says when it was made.
- Without a forecast, a place shows one line instead of the card. That is expected and not reported as an error.
- `WeatherIcon.tsx` uses `lottie-react-native`, a native library, so an older development build cannot show it. `WeatherIcon.web.tsx` is the still version for the browser, where Lottie would need another library. The large icon pauses while another screen covers its own.

**Verified** in Chromium in mock mode at 360 points in Sinhala and Tamil, and at 430 in English. **Not run:** the animations on a device.

## Explore

```mermaid
flowchart LR
  area["Area: position of the user or a chosen place"] --> search["Search: area, distance, kind"]
  search -- "400 ms after the last tap" --> api["GET /v1/explore"]
  api --> list["Our places, then others"]
  list -- "20 places at a time" --> weather["POST /v1/weather/summaries"]
  list -- "answer and weather" --> copy[("SQLite: last_explore")]
  copy -- "without a connection" --> list
```

- Nothing is searched before there is an area. Each search can cost the server up to 6 credits of its daily limit.
- The search is in memory only (`stores/exploreSearch.ts`), because it can hold where somebody is.
- The order is made on the device, so changing it needs no request. "Best known" uses our ratings, and for other places whether an encyclopedia or a heritage list knows them. "Hidden gems" is the opposite.
- Guests get our own places. If the daily limit is reached or the map provider fails, our places stay and a sentence says why others are missing.
- **Without a connection** the last answer is shown with the time it was saved. It has its weather for up to 3 hours, because "now" would be wrong later. Only the last answer is kept, one per account, and signing out removes it.
- "Open this area in Google Maps" carries the position and a zoom, no name and no search.

**Verified** in Chromium in mock mode, at 430 points in English and at 360 in Sinhala and Tamil. **Not run:** on a device, and with the real API as a signed-in user.

## API client

- Types are generated from the backend's OpenAPI document into `src/lib/api/schema.d.ts`. The main repository's contract workflow fails if they are out of date.
- Errors are RFC 9457 problem details and become one `ApiError` with type, status, request ID and retry time.
- `EXPO_PUBLIC_API_MODE=mock` replaces the network with fixtures typed from the same schema, so the app runs without a backend. The fixtures are part of every build, which costs a few kilobytes and keeps one code path.
- A request is given up after 20 seconds. Queries are repeated up to twice, and only for failures that can pass by themselves. A rate limit is never repeated automatically.

## Search

- **Our own places come first.** The app matches the 50 most popular ones within the chosen distance by itself, also for guests. The API adds those of the whole island, by their names in English, Sinhala and Tamil. Each place is listed once. The filters apply to both; 50 km, the largest distance, does not limit the search by name.
- Suggestions are requested 500 ms after the last letter, from three letters on. This saves requests, which have a daily limit.
- A suggestion already holds the name, area and position. Choosing one therefore costs no request. Only a link to `/places/found/[id]` asks the API.
- If a search with Sinhala or Tamil letters finds nothing at all, the screen suggests the English name, because the map provider knows few names in these scripts.
- Remembered on the device: our own places that were opened, and the words the user typed.

## Trips and routes

```mermaid
flowchart LR
  place["Place screens"] -- "Add to trip" --> draft["Trip draft, in memory"]
  draft --> planner["Planner: order, stays, vehicle, start time"]
  planner --> request["Route request, in memory"]
  place -- "Directions" --> request
  request --> screen["Route screen"]
  screen -- "POST /v1/routes/compute" --> api["API"]
  screen -- "stops with arrival times" --> weather["POST /v1/weather/summaries"]
  screen -- "coordinates" --> links["Google Maps, Waze"]
```

- A trip has at most 10 stops including start and destination. The app asks for one route; other routes are shown by Google Maps.
- A route is requested when its screen opens and when the user taps "Refresh", because every request counts towards the daily limit. Nothing of the answer is stored.
- **Start time.** A trip starts now, or at a quarter of an hour today or within the next nine days, which is about as far as the forecast goes. All times are those of Sri Lanka, whatever the device says. A chosen time that has passed counts as "now", and the planner says so. It is saved with the trip as `depart_at`, on the device in the column that the third version of the local database adds.
- **Weather at the stops.** One request asks for the weather at the time each stop is reached, rounded down to a quarter of an hour. A stop without a forecast gets none and a sentence below the list says so. If the request fails, the route is shown without weather. Rain is given in millimetres only where the forecast has single hours, for about two days; later it covers six hours, which would look like too much.
- The stops reach the route screen through a store, not through route parameters, because parameters end up in links and histories.
- The API answers with typical speeds, not live traffic. Times are labelled "Estimate without live traffic".
- The app draws no map and contains no map SDK or key. The screen shows the route as text, and Google Maps or Waze shows the map.

### Links to navigation apps

`src/lib/navigation.ts` builds [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started), which need no key, no account and no billing (read on 2026-12-21). They hand over coordinates only, never the route, names or place IDs.

| Button | Link | Why |
| --- | --- | --- |
| Open in Google Maps | All stops in order | A preview with the map and live traffic. A trip has at most 8 stops in between, and the app of Google Maps accepts 9 |
| Stops 1–5, 5–9, 9–10 | One part of a trip with more than 5 stops | Browsers on phones accept only 3 stops in between |
| Navigate to … | One stop and no origin, then the button names the following stop | A preview from where the user is. The user chooses a route and taps Start in Google Maps. The button goes on only if a link opened |
| Open destination in Waze | The last stop | Waze accepts one destination |

**Other routes.** Google Maps offers them only without stops in between. **Verified** on 2026-12-21 on google.com/maps in desktop Chromium: Colombo to Kandy showed three routes, Colombo to Ella with a stop in Kandy showed one. Google's help does not mention this limit, and the apps for Android and iOS are **not yet verified**. The route screen says that a trip with stops in between may show one route, and that "Navigate to …" is the place to choose. No link has `dir_action=navigate`, because it would start at once.

**Which link opens.** `useOpenLink` tries the links of `navigation.ts` in order and shows a text if none opens. An error is never logged, because it contains the coordinates.

| System | 1 | 2 | 3 |
| --- | --- | --- | --- |
| iOS | `comgooglemapsurl://`, the app of Google Maps | `https://www.google.com/maps/…` | `https://maps.apple.com/directions`, needs iOS 18.4 |
| Android | `https://www.google.com/maps/…`, which opens the app by itself | | |

The app does not ask `canOpenURL` first. [Apple](https://developer.apple.com/documentation/uikit/uiapplication/open(_:options:completionhandler:)) lets an app open any scheme and answers whether it worked, while `canOpenURL` needs `LSApplicationQueriesSchemes` in the build. That list is in `app.config.ts` for a later use only. The scheme [`comgooglemapsurl`](https://developers.google.com/maps/documentation/urls/ios-urlscheme) takes the whole web link; `comgooglemaps` knows neither stops in between nor motorbikes. Apple Maps has no motorbikes either and shows the way for cars.

A trip that begins with "My location" has no origin in its link, so Google Maps uses the position at that moment. The mark for it, `isUserPosition`, is never saved: in a saved trip, the position is an ordinary place, because the user may be somewhere else by then.

The next stop to navigate to is kept in memory only. If the system closes the app during a long drive, the button begins with the first stop again, and the arrow beside it skips stops.

## Sign-in

```mermaid
sequenceDiagram
  participant U as User
  participant A as App
  participant S as Supabase Auth
  participant B as Serisara API
  U->>A: email address
  A->>S: send a code
  S-->>U: email with 6 digits
  U->>A: code
  A->>S: verify
  S-->>A: access token, refresh token, user
  A->>A: SecureStore
  A->>B: Bearer token with every request
```

- Guests can look around, search our own places and plan a trip. In Explore they see only our own places. Searching the map provider, routes, offline guides and saving need an account, because the API refuses guests there. Mock mode refuses them too.
- `src/lib/auth` hides the service behind one interface. Mock mode accepts any address with the code 123456.
- A session is larger than the 2048 bytes that an entry of SecureStore may safely hold, so it is stored in parts.
- Supabase reports no session if the access token ran out while there is no connection. The app then shows the user of the stored session, because saved trips must open offline. The token is renewed when the connection is back; only a refusal by the server signs the user out.
- Google uses the system's browser window and PKCE. The button appears only if the Supabase project has a Google client. React Native has no Web Crypto, so `webCrypto.ts` supplies the secure random numbers and the hash that PKCE needs.
- The app reads and changes its own row in `profiles` directly under row level security. Query keys of personal data start with `me` and are dropped when another person signs in.

**Verified** in Chromium against the local Supabase: code by email, wrong code, name change, restart, restart offline with an expired token, sign-out. **Not run:** Google sign-in, which needs an OAuth client, and SecureStore on a device.

## Terms and privacy policy

Both are pages of the API (`/legal/terms`, `/legal/privacy`) and open in a browser inside the app, in the language of the app. A correction therefore reaches everybody without a new version. Mock mode without `EXPO_PUBLIC_API_URL` has no server and says so. The app has no check mark for agreeing: signing in does, and the sentence above the links says this.

## Deleting the account

```mermaid
sequenceDiagram
  participant U as User
  participant A as App
  participant B as Serisara API
  U->>A: Profile, Settings, Delete account
  A->>B: POST /v1/me/deletion-code
  B-->>U: email with 6 digits
  U->>A: code, then "Delete my account" twice
  A->>B: DELETE /v1/me with the code
  B-->>A: 204, everything on the server is gone
  A->>A: eraseDevice: session, SQLite, photos, settings, photo cache
```

- The server goes first. The device is emptied only after its answer, so after a failure the app is as it was.
- `eraseDevice` reports a step that fails and goes on with the next one, because the account no longer exists by then. Only the choice of language stays, as it belongs to the device.
- Repeating the request is safe: the API answers 204 again if its first answer got lost.
- Without a connection the button is disabled and the screen says why. There is no waiting deletion in the outbox.
- Mock mode plays the whole way with the code 123456. Afterwards the demo account is empty.

**Verified** on 2026-12-17 in Chromium against the local API and Supabase: wrong code, right code, empty browser storage, guest after a restart, no row left in `auth.users`. **Not run:** on a device.

## Location

- Asked for only after a tap on "Use my location", and only while the app is open.
- Without it, or outside Sri Lanka, places around Kandy are shown, and the screen says so.
- Rounded to about 100 metres before it is sent to the API. Kept in memory only.

## Offline

Offline means our own places, tips and photos, the stops of saved trips, and the last answer of [Explore](#explore).

```mermaid
flowchart LR
  screens["Screens"] -- "read and write" --> db[("SQLite: packs, trips, favorites, last_explore")]
  db -- "every change adds an entry" --> outbox[("outbox")]
  outbox -- "1. push, in order" --> api["API, Supabase"]
  api -- "2. pull" --> db
  api -- "guide pack" --> packs["features/offline"]
  packs --> db
  packs --> files["Photo files"]
```

| Topic | Rule |
| --- | --- |
| Saved trips and places | The device is read and written first, so a tap works at once and without a connection |
| When a sync runs | After sign-in, after a change, when the connection or the app returns, and a minute after a failure |
| Temporary failure (no connection, 401, 429, 5xx) | The entry stays with its body and key, and everything after it waits |
| Final refusal (other 4xx) | The entry goes, and the trip is marked "Only on this device" |
| Create a trip | Sends an `Idempotency-Key`, so a lost answer cannot create it twice |
| Change elsewhere and here | The change that waits on this device wins. There is no merging |
| Pull | Trips whose time of change differs are read again. Trips missing on the server are removed |
| Saved places | Keep a copy of our own place, renewed daily, at most 20 per sync |
| Guide pack | Photos first, then one transaction. An older version stays in use until the new one is complete |
| Places without a connection | Home, search and place details fall back to packs and copies |
| Signing out | Removes trips, saved places, the last answer of Explore and waiting changes, after a question if something would be lost. Guide packs stay |
| Deleting the account | Removes everything, guide packs too |

- A stop is saved with its position. One of our own places keeps its ID, so its name stays up to date; any other stop keeps its name as the label. Saved trips can therefore be read and changed without a connection. Only the route needs one.
- Test versions stored places from Google without a position. Such stops are left out when a trip is read.
- Photo files lie in the documents folder, because the system may empty the cache folder. iOS therefore includes them in backups (**Open Question**: exclude them with a native module if packs grow).
- `OfflineFrame` trusts the device's own state of the connection. NetInfo's test request to a Google server is switched off.

**Verified** in Chromium against the local API and Supabase: guide download, places and trips without a connection, restart without a connection, upload afterwards, a lost answer (two requests, one trip), change and deletion. **Verified** by tests with the SQLite of Node.js: the rules in the table. **Not run:** SQLite and photo files on a device.

## Languages

- English, Sinhala and Tamil. The choice on the Profile tab comes first, then the language of the device, then English. A test keeps keys and placeholders of all three in step.
- **Open Question:** the Sinhala and Tamil texts were not written by native speakers and **need a native review** before a release. The [review kit](../i18n-review/README.md) is ready to be sent.
- Android and iOS list the languages in their own settings for the app. A choice made inside the app comes before that one.
- Names, descriptions and tips of our places are shown as the API delivers them, at present in English.
- The choice stays on the device. `profiles.locale` in the database is not written, because nothing reads it yet.

## Error reports and statistics

| | Sentry | PostHog |
| --- | --- | --- |
| Switched on by | `EXPO_PUBLIC_SENTRY_DSN` | `EXPO_PUBLIC_POSTHOG_KEY` |
| Sends | Crashes, unexpected API errors with their request ID | `app_opened`, `route_computed`, `trip_saved`, `guide_downloaded` with counts and the kind of travel |
| Never sends | Account, positions, search texts, parameters of addresses, screenshots | Account, names, positions, IDs of places |
| Code | `src/lib/monitoring.ts` | `src/lib/analytics.ts` |

- Without a key, Metro leaves the library out of the bundle.
- Breadcrumbs are cut down to kind, time, method, status and path. Lost connections, refused requests and rate limits are not reported.
- PostHog counts installations by a random ID on the device and creates no profiles. As with any request, the service sees the IP address; its project settings decide whether it is kept.
- `CrashScreen` replaces the app after an error while drawing and offers another try.

**Verified** in Chromium against a local dummy server: both libraries send, and neither the test's position, email address, search text nor trip title was in their data. **Not run:** the real services, and crashes of native code.

**Open Question:** the draft of the privacy policy says that both services are switched off. Before a key is set, it must be changed, and it must be decided whether users are asked first. For readable error locations, a release build also needs Sentry's Expo plugin and its upload of source maps.

## Performance

| Measure | Where |
| --- | --- |
| Photos are kept in memory and on disk by `expo-image`. They are ours: the photos of our places are copies of free files from Wikimedia Commons in our storage, served with a cache lifetime of a year, so a photo is fetched once | `Photo` |
| A place card loads the other photos of its place only when it opens, once | `PlaceMarquee` |
| Lists of places, trips and search results draw visible rows only | `FlatList` |
| Cards and rows are memoised. Saving a place draws only its card again, and the copy of that card that closes the loop of the moving row, which a test checks | `PlaceMarquee`, `PlaceRow` |
| The moving row is moved on the UI thread, one frame at a time, and stops when its screen is out of view | `PlaceMarquee` |
| Libraries without a key are left out | `metro.config.js` |

Measured on 2026-12-17: the Android bundle has 5.6 MB of Hermes bytecode, and 8.5 MB with both keys. Start time, scrolling and memory on a device: **not run**.

## Configuration

Read once in `app.config.ts` and `src/lib/env.ts`. Every variable is described in `.env.example`. Only publishable values are allowed in the app.

**Builds:** `eas.json` has two profiles for testing. `preview` runs in mock mode and refuses plain HTTP, like every build for the public. `development` loads the code from a laptop and is the only one that may use plain HTTP; `APP_VARIANT` tells `app.config.ts`, and a test checks both. There is no profile for the stores yet. See the [phone test plan](PHONE_TEST_PLAN.md).

## Decisions that differ from the first plan

| Plan | Here | Why |
| --- | --- | --- |
| MMKV for key-value storage, and the query cache persisted in it | `expo-sqlite` key-value store, no persisted query cache | One native dependency less; what must survive a restart is in SQLite |
| Error reports in every build | Libraries only in builds with a key | They add half of the bundle's size again |
| Last route available offline | Routes need a connection | Arrival times would be out of date |
| Google map with coloured traffic inside the app | Route as text, map in Google Maps | A map in the app needs a Google Cloud project with billing |
