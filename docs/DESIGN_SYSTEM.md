# Design system

The visual direction of the app. The maintainer approved the redesign on 2026-12-22: light sky gradients, frosted glass, skies that follow the weather, Montserrat and Inter. The values are **Implemented** in `src/theme/tokens.js`; the main repository's [brand guide](https://github.com/ChamathDilshanC/serisara/blob/main/docs/BRAND.md) describes both.

The screenshots in [design/reference](design/reference) are **style references only**. Their photos, avatar, names and texts are not Serisara's and must not appear in the app. The app uses its own photos from Supabase Storage and a neutral gradient where none exists.

## From reference to Serisara

| Element | Reference | Serisara |
| --- | --- | --- |
| Background | White, generous space | `Backdrop`: pale sky blue at the top, fading to white. A dark theme is Proposed for later |
| Greeting | "Hi, David", grey line below | A pin with the place ("Near you" with a position, otherwise Kandy), then the name of the user and "Explore Sri Lanka". The weather of that place follows the search bar as a card with its own sky |
| Search | Outlined pill with a divider and a filter icon | Opens the search screen; the filter opens a sheet |
| Section header | Bold title, grey "View all" | The same, reused on all screens |
| Filter chips | Active near-black with a soft shadow, inactive very light | Popular, Nearby, Hidden gems, Latest |
| Place card | Tall photo card, heart in a translucent circle, dark glass panel with name, place and rating | The same. No rating is shown for a place without reviews |
| Tab bar | Outlined icons; the active one is filled, with a red dot below | A floating pill of glass with Home, Explore, Trips, Saved, Profile, each with its name |
| Details hero | Large rounded photo, two circle buttons, glass panel with a fact on the right | The photo fills the width under the status bar; the white sheet with the name, district and distance from you overlaps it. Serisara sells nothing, so no screen shows an amount of money |
| Tabs | Bold active, grey inactive | Overview, Details, Tips |
| Stat chips | Duration, weather, rating | Visit time, category, rating. The weather has its own card above the tabs |
| Body text | Grey, fading out at the bottom | The same, with "Read more" |
| Main button | Full-width near-black pill with a paper plane | "Add to trip". A secondary button opens directions. No booking |

## Colours

Defined in `src/theme/tokens.js` and used as Tailwind classes. Contrast ratios are calculated by a unit test.

| Token | Value | Use | Contrast |
| --- | --- | --- | --- |
| `ink` | `#1F252B` | Titles, text, icons | 15.5 on white |
| `ink-strong` | `#1B1B1B` | Main button, logo | 17.2 on white |
| `muted` | `#56616B` | Secondary text | 6.3 on white, at least 4.5 on light glass |
| `action` | `#1E5FBF` | Links, the active field, the caret, small action icons | 6.1 on white; white on it 6.1 |
| `line` | `#D3DFEA` | Borders, dividers | Decorative |
| `surface`, `surface-soft`, `surface-strong`, `mist` | `#FFFFFF`, `#F2F6FA`, `#E3EBF3`, `#E6F0FA` | Backgrounds, panels, loading shapes, the top of the sky | |
| `accent` | `#E5383B` | The stop dot of the logo, the last stop of a route, the active tab dot. Never text | 4.2 on white, for shapes only |
| `danger` | `#B42318` | Error texts, the button that deletes the account | At least 4.5 both ways |
| `success` | `#146C3B` | A code that was accepted | At least 4.5 on white |
| `glass-light`, `glass-edge` | White at 72 % and 90 % | Frosted panels, search, tab bar on the light backgrounds | |
| `glass-sky`, `glass-sky-edge` | `rgba(9, 24, 48, 0.26)`, white at 22 % | Panels on the skies of the weather | White text at least 4.5 on every sky |
| `glass` | `rgba(12, 24, 40, 0.68)` | Panels on photos | White on it: at least 4.5 on any photo |
| `glass-button` | `rgba(47, 47, 47, 0.56)` | Circle buttons on photos | White icon: at least 3.4 on any photo |
| `sky-day`, `sky-night` | `#A9CBEA`, `#3D5277` | Behind small weather icons | Decorative |

Gradients, also in the tokens:

| Name | Colours, top to bottom | Use |
| --- | --- | --- |
| `backdrop` | `#E6F0FA`, `#F4F8FC`, `#FFFFFF` | Behind the screens |
| `welcome` | `#CFE3F7`, `#E8F1FA`, `#FFFFFF` | Onboarding and sign-in |
| `skies.sunny` | `#1257B4`, `#2B73CF`, `#4E8FDB` | Weather by day, clear or partly cloudy |
| `skies.cloudy` | `#44505F`, `#5F6C7A`, `#76828E` | Cloudy and fog |
| `skies.rain` | `#1F2935`, `#364353`, `#4E5A68` | Rain and thunderstorms |
| `skies.night` | `#0A1330`, `#18285A`, `#2E3F7A` | Clear nights |

`illustration` holds the colours of the pictures of the intro: the glow, the road, the tiles of a temple and of nature, sun, cloud and rain, and `#BFD0E0` for the page dots that are not current. They are decoration only: no text stands on them, and the current dot is also wider and named for screen readers.

## Shape, space and depth

| Scale | Values |
| --- | --- |
| Radius | `tile` 8, `chip` 12, `panel` 16, `card` 20, `sheet` 28, `pill` 999 for buttons |
| Spacing | 4-point grid: 4, 8, 12, 16, 24, 32, 48. Screen margin 24 |
| Elevation | One soft shadow, `0 12px 30px` in a blue-grey at 12 % |
| Rings | `rings.action`, `rings.danger`, `rings.success`: a 3-point ring at 16 to 18 % around a field with the focus, an error or an accepted value. The border in the full colour carries the meaning |
| Glass | Blur 40 behind light glass on iOS. Android draws the tinted colour without blur, which looks the same on a smooth gradient and stays fast on mid-range phones |
| Touch target | At least 44 × 44 |

## Type

Montserrat for titles, Inter for everything else, numbers included. In Sinhala and Tamil the whole app uses Noto Sans Sinhala or Noto Sans Tamil, which also contain Latin letters and digits. All are under the SIL Open Font License, come from `@expo-google-fonts` and are part of the app: nothing is downloaded. Only the weights below are bundled.

React Native has no font fallback lists. So the classes name roles, `font-title` and so on, which are CSS variables. `FontScope` at the root sets them for the language shown, and NativeWind resolves them when a text is drawn.

| Role class | English | Sinhala, Tamil |
| --- | --- | --- |
| `font-title` | Montserrat 700 | Noto 600 |
| `font-heading` | Montserrat 600 | Noto 600 |
| `font-body` | Inter 400 | Noto 400 |
| `font-medium` | Inter 500 | Noto 500 |
| `font-label` | Inter 600 | Noto 600 |

| Size class | Size / line | Use |
| --- | --- | --- |
| `text-display` | 72 / 80 | The temperature on the weather screen |
| `text-large` | 44 / 52 | The temperature on a weather card |
| `text-title` | 30 / 40 | Greeting, screen titles |
| `text-heading` | 20 / 30 | Section headers, place name |
| `text-body` | 16 / 26 | Text, inputs |
| `text-label` | 16 / 24 | Buttons, chips |
| `text-caption` | 14 / 20 | Secondary facts |
| `text-small` | 12 / 18 | Credits, hints |

Text scales with the system setting up to 1.3 without clipping. Larger settings are capped in fixed-height controls only.

## Components

All in `src/components/ui`. They know tokens and props, never data or translations.

| Component | Notes |
| --- | --- |
| `PlaceCard` | The heart lies beside the card's button, so that screen readers reach both. On photos a saved heart is filled white, because red on the grey circle is too faint |
| `GlassPanel` | Three tones: `photo` (dark, on photos), `light` (frosted white with a white edge and the soft shadow, on the light backgrounds) and `sky` (dark, on the skies of the weather). Blur on iOS and in browsers only; Android draws the tinted colour, which already gives the contrast |
| `Backdrop` | The background of a screen, first inside its root view: `screen` or the bluer `welcome` |
| `SkyBackground` | The sky of the weather. A new sky fades in over 600 ms, at once with reduced motion |
| `Photo` | Falls back to a neutral gradient without a photo or when loading fails |
| `IconCircleButton` | `glass` on photos, `plain` (light glass) on the light backgrounds, `sky` on the skies. With `isOn` it is a switch |
| `SearchBar` | Frosted pill with a search icon. Button on the home screen, text field on the search screen |
| `FilterChip` | One of a group, announced as a radio button. Light glass, or near-black when chosen. An icon in front is optional |
| `TextTabs` | Tabs made of words |
| `ExpandableText` | Fades out until "Read more" |
| `BottomSheet` | Closes with its button, a tap outside, or the back action |
| `PlaceRow` | Compact line of a place for lists |
| `TextField`, `ToggleRow` | Input with label, hint and error; switch whose whole row can be tapped |
| `SectionHeader`, `StatChip` | |
| `SegmentedControl` | Few short choices side by side on a pill. The white highlight slides within 200 ms |
| `FadeIn` | New content rises by 12 points and appears within 280 ms, at once with reduced motion |
| `Logo` | At sign-in and under Profile, About. Always from the outlines, never typed as text. The name is Montserrat Bold |
| `Avatar` | Photo, initials, or a neutral symbol |
| `ListRow` | Icon on a pale tile, two lines and an arrow, on light glass. For lists and for links to other screens |
| `ConfirmSheet` | Before something that cannot be undone. The button names the action. `isDestructive` makes it red |
| `OfflineFrame` | Dark line above every screen while there is no connection |
| `PrimaryButton` | A pill, near-black. Also outlined, as `secondary`, and red, as `danger`. Red is kept for deleting the account, so that it stays a warning |
| `OtpInput` | A code with one box per digit, typed into one hidden field: typing moves on, backspace empties the box before the caret, a pasted code fills all boxes, and phones offer the code (`oneTimeCode` on iOS, `sms-otp` for the autofill service on Android). The active box has a blue ring and a blinking caret; a wrong code turns the boxes red and shakes them once; an accepted one turns them green. Screen readers read the one field, its value and the hint or error. With reduced motion the caret stands still and nothing rolls or shakes |
| `GoogleButton` | In the sign-in feature. Google's rules require its logo in the original colours and no other icon |
| `TabBar` | A floating pill of light glass. Icon and name for every tab; the active one is a near-black pill. Long names shrink to at most 75 % instead of wrapping: the longest Tamil names need about 80 % on a phone 375 points wide. Browsers cannot shrink text, so there they are cut off |
| `Skeleton`, `EmptyState`, `ErrorState` | See below |

Icons come from Lucide (ISC licence), one import each in `icons.ts`.

### Weather

The weather feature has its own icons, 12 animations of [Meteocons](https://github.com/basmilius/meteocons) (MIT licence, notice in `assets/weather`), drawn by Lottie. In a browser, still Lucide icons take their place.

| Part | Notes |
| --- | --- |
| `WeatherCard` | A card with the sky of the weather: place, temperature, sky, high and low, and the large icon. A tap opens the weather. Without a forecast it is one line of glass that asks again after a tap, because the rest of the screen works without it |
| `WeatherSheet` | A full screen under the sky of the weather (`skyOf`: rain, night, cloudy or sunny): now in large type, 24 hours, facts in two columns, up to 7 days, on panels of `sky` glass. A bar compares the temperatures of the days. All text is `on-dark`, which keeps 4.5:1 on every sky |
| `WeatherBadge` | Small icon, which moves once, and the temperature. For lists |
| `WeatherCredit` | Wherever a forecast is shown: "MET Norway" and "CC BY 4.0" as links, and the word "adapted". The licence requires all three |

### Explore

| Part | Notes |
| --- | --- |
| Area, distance, kind | Above the list. They disappear without a connection, because no other search is possible then |
| `ExploreCard` | Photo or icon of the kind, name, kind, straight-line distance, `WeatherBadge`, and a plus button beside it, not inside |
| Order | Ours under "On Serisara", then "More places", each in the chosen order |
| Fewer than 5 places | Offers a larger distance. The app never enlarges it by itself |
| `AddToTripSheet` | The planned trip, a new one or a saved one. A planned trip is replaced only after a question |

### Intro

Three pages at the first start, in `src/features/onboarding`: discover places, plan a trip and hand it to Google Maps, then weather, offline and languages. The tab layout opens it as long as the device has not shown it; a link to another screen opens that screen directly. Skip and "Get started" both end it, at sign-in, or where it was opened for someone who is signed in. Profile, Settings, "Show the intro again" opens it once more. Deleting the account keeps the mark, like the language.

| Part | Notes |
| --- | --- |
| Pager | Swipe or Next. Pages out of view are hidden from screen readers, and the title of a new page is read out. The dots follow the finger and are named "Page 2 of 3" |
| Pictures | Drawn with SVG in units of 342 points and scaled to the room that the text leaves, at most 1.2 times. Hidden from screen readers; their texts keep their size. Place names are those of our own places |
| Languages | The last page offers English, Sinhala and Tamil as on Profile, because its text promises them |

### Start time and route

| Part | Notes |
| --- | --- |
| `StartTimeSheet` | "Now" and the next days as chips, then hours and quarters of an hour as buttons. No wheel and no typing, so it works the same with a finger, a keyboard and a screen reader. Times that have passed cannot be chosen, and the button names the choice |
| `RouteTimeline` | For each stop the time, the stay and the weather at that time. The day is written only where it changes |

## States

| State | Rule |
| --- | --- |
| Loading | Skeleton in the shape of the content |
| Empty | One sentence and one action |
| Error | What happened and how to recover. Retry only if it can help |
| Rate limited | "Try again in N seconds" from `Retry-After`; no automatic loop. After more than two minutes it is a daily limit, which is explained without a countdown |
| Offline | A banner that stays; what works offline remains usable |

## Motion

150 to 300 ms, only to explain a change; a sky fades over 600 ms. With reduced motion switched on, movement is replaced by an immediate change. Only three things move endlessly: the slow pulse of `Skeleton`, the large weather icon while its screen is open, and the picture of the intro page in view. The intro waits for the system's answer about reduced motion before anything moves. Weather icons in lists move once or not at all.

Animate with `Animated` from React Native, started in an effect. Do not use the classes `animate-*` and `transition-*`: NativeWind 4 starts them while React renders, and Reanimated warns about it at every render. An `Animated.View` takes styles only: in browsers its classes have no effect, so they go on a view inside. ESLint checks this.

## Accessibility

- Every icon button has a label, and a toggle announces its state.
- Colour is never the only signal.
- Drag to reorder always has "move up" and "move down" as an alternative.
- A route is text: stops, times and distances. The map is in Google Maps or Waze.
- Places and routes of the map provider carry `MapCredit`: two underlined links in `muted`, each at least 44 high, not translated.
- Travel times always carry the label "Estimate without live traffic".
- Names wrap instead of being cut off, and a section's action moves to its own line if both do not fit. Tamil words are up to twice as long as English ones.
- Errors and a lost connection are read aloud when they appear.
- States are written as `aria-checked`, `aria-selected`, `aria-busy` and so on. React Native understands them on all platforms, browsers do not understand `accessibilityState`.

**Verified** on 2026-12-17 in Chromium with axe-core on 18 views (its rules for WCAG 2 A and AA), in all three languages, and at 360 points with text 1.3 times as large, later also on the six views of deleting the account: every control is at least 44 × 44, and only the hint of the search bar is shortened. One finding remains in browsers only: React Native for Web gives sheets no name. The route screen was checked again on 2026-12-21 in Chromium at 360 points in Tamil with nine stops, by measuring its controls and by eye, without axe-core. After the redesign, on 2026-12-22, axe-core checked ten views in each language in Chromium at 360 points (home, saved, profile, trips, trip, search, offline guides, sign-in, place details, weather), with the rules of WCAG 2.0 and 2.1 A and AA. Its WCAG 2.0 rules find nothing. The rule for a visible label in the name (2.5.3) flags cards and rows whose name joins their texts with commas, "Offline guides, Places, …" against the visible "Offline guides Places, …": the words are all there, in order. **Not run:** TalkBack and VoiceOver.

## Screenshots

Taken from Expo web in mock mode, in Chromium, 430 points wide. They show the app as it is, not a target. All were taken again on 2026-12-22 after the redesign.

| Screen | Image |
| --- | --- |
| Home | [home.png](design/screenshots/home.png) |
| Place details | [place-details.png](design/screenshots/place-details.png) |
| Explore, adding a place to a trip | [explore.png](design/screenshots/explore.png), [add-to-trip.png](design/screenshots/add-to-trip.png) |
| Weather. The browser shows still icons, the app animated ones | [weather.png](design/screenshots/weather.png) |
| Search | [search.png](design/screenshots/search.png), [filters.png](design/screenshots/filters.png) |
| Trip planner | [trip.png](design/screenshots/trip.png), [stop.png](design/screenshots/stop.png), [start-time.png](design/screenshots/start-time.png) |
| Route | [route.png](design/screenshots/route.png) |
| Saved places, trips | [saved.png](design/screenshots/saved.png), [trips.png](design/screenshots/trips.png), [saved-trip.png](design/screenshots/saved-trip.png) |
| Offline guides, without a connection | [offline-guides.png](design/screenshots/offline-guides.png), [offline.png](design/screenshots/offline.png) |
| Sign-in, with the links to the terms and the privacy policy | [sign-in.png](design/screenshots/sign-in.png), [code.png](design/screenshots/code.png) |
| Profile | [profile.png](design/screenshots/profile.png) |
| Deleting the account | [delete-account.png](design/screenshots/delete-account.png), [delete-account-confirm.png](design/screenshots/delete-account-confirm.png) |
| Intro | [intro-discover.png](design/screenshots/intro-discover.png), [intro-plan.png](design/screenshots/intro-plan.png), [intro-ready.png](design/screenshots/intro-ready.png). Still pictures of moving scenes |
| Sinhala, Tamil | [home-sinhala.png](design/screenshots/home-sinhala.png), [home-tamil.png](design/screenshots/home-tamil.png), [trip-tamil.png](design/screenshots/trip-tamil.png) |

There is a short [brand guide](https://github.com/ChamathDilshanC/serisara/blob/main/docs/BRAND.md), but no Brand Book. Creating one needs an explicit request.
