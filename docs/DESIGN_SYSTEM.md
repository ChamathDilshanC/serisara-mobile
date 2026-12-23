# Design system

The visual direction of the app. On 2026-12-23 the maintainer chose **Material 3**, built with React Native Paper, in place of the frosted glass and skies approved on 2026-12-22: flat tonal surfaces, the colour roles of Material 3 made from the brand blue, pill buttons, a navigation bar with a tonal indicator, Plus Jakarta Sans and Inter. The values are **Implemented** in `src/theme/tokens.js` and `src/theme/paper.ts`; the website uses the same colour roles, and the main repository's [brand guide](https://github.com/ChamathDilshanC/serisara/blob/main/docs/BRAND.md) describes both.

The screenshots in [design/reference](design/reference) are **style references only** for the layout of the screens. Their photos, avatar, names and texts are not Serisara's and must not appear in the app. The app uses its own photos from Supabase Storage and a neutral gradient where none exists.

## React Native Paper

`FontScope` at the root puts Paper's `PaperProvider` around the app, with the theme of `paperTheme()` for the script of the language shown, so Paper's components use the same colours and fonts as the `font-*` and colour classes. Paper asks for icons by name; the app answers with its own Lucide icons, and only for the few names Paper's components use.

The shared components are built on Paper's `TouchableRipple` (exported as `Ripple`, with NativeWind classes), which draws the Material 3 ripple and the state layers of pressed and hovered elements. `TextField` is Paper's outlined `TextInput` and `ToggleRow` uses Paper's `Switch`. Buttons, chips, tabs and the navigation bar are drawn by the app on the ripple, because they must say `aria-busy`, `aria-checked` or `aria-selected` to screen readers, which Paper's own buttons do not pass on.

## Colours

Material 3 colour roles, light scheme, made from the brand blue #1E5FBF with Google's material-color-utilities 0.3.0: primary is the brand blue itself, with its containers from the same hue; secondary, error and the surfaces come from the Tonal Spot scheme of that blue; tertiary from the green #146C3B. They are Tailwind classes such as `bg-primary-container` or `text-on-surface-variant`. A unit test calculates the contrast of every pair that carries text.

| Role | Value | Use | Contrast |
| --- | --- | --- | --- |
| `primary`, `on-primary` | `#1E5FBF`, `#FFFFFF` | Main buttons, links, the active field, small action icons | 6.1 |
| `primary-container`, `on-primary-container` | `#D8E2FF`, `#004494` | Icon circles, avatar, step numbers | 7.2 |
| `secondary-container`, `on-secondary-container` | `#DBE2F9`, `#3F4759` | Chosen chips and segments, the indicator of the navigation bar | 7.2 |
| `secondary` | `#575E71` | Numbers of the stops between start and destination | White on it 6.5 |
| `tertiary`, `tertiary-container`, `on-tertiary-container` | `#146C3B`, `#A1F5B7`, `#005229` | A code that was accepted, the rating on place cards | 7.3 on its container |
| `error`, `error-container`, `on-error-container` | `#BA1A1A`, `#FFDAD6`, `#93000A` | Error texts, the button that deletes the account, error icons | 6.2 on surface |
| `surface`, `on-surface`, `on-surface-variant` | `#F9F9FF`, `#1A1B20`, `#44474F` | Screens, text, secondary text | 8.9 for secondary text |
| `surface-container-lowest` to `-highest` | `#FFFFFF`, `#F3F3FA`, `#EEEDF4`, `#E8E7EF`, `#E2E2E9` | Cards, sheets, the navigation bar, the search bar, loading shapes | |
| `outline`, `outline-variant` | `#75777F`, `#C4C6D0` | Borders of outlined buttons and chips, dividers | 4.3 for outline |
| `inverse-surface`, `inverse-on-surface`, `inverse-primary` | `#2F3036`, `#F0F0F7`, `#ADC6FF` | Kept for snackbars and the website | |
| `stop` | `#E5383B` | The stop dot of the logo, the last stop of a route. Never text | 4.2 on white, for shapes only |
| `photo-scrim`, `photo-button` | `rgba(12, 24, 40, 0.68)`, `rgba(47, 47, 47, 0.56)` | Text panels and circle buttons on photos | White at least 4.5 and 3.4 on any photo |
| `sky-container`, `sky-outline` | `rgba(9, 24, 48, 0.26)`, white at 22 % | Panels on the colours of the weather | White at least 4.5 |
| `on-dark`, `on-dark-muted` | `#FFFFFF`, `#E3E9FA` | Text on photos and on the colours of the weather | |

The weather has one flat colour per sky, a colour by content in the sense of Material 3:

| Name | Colour | Use |
| --- | --- | --- |
| `skies.sunny` | `#1E5FBF` | Weather by day, clear or partly cloudy |
| `skies.cloudy` | `#56616E` | Cloudy and fog |
| `skies.rain` | `#364353` | Rain and thunderstorms |
| `skies.night` | `#18285A` | Clear nights |

`ripples` holds the pressed state layers: the content colour at 12 %. `illustration` holds the colours of the pictures of the intro: the glow, the road, the tiles of a temple and of nature, sun, cloud and rain, and `#BFD0E0` for the page dots that are not current. They are decoration only: no text stands on them, and the current dot is `primary`, wider, and named for screen readers.

## Shape, space and depth

| Scale | Values |
| --- | --- |
| Radius | The Material 3 shape scale: `tile` 8 (fields), `chip` 8, `panel` 12, `card` 16, `sheet` 28, `pill` 999 for buttons |
| Spacing | 4-point grid: 4, 8, 12, 16, 24, 32, 48. Screen margin 24 |
| Elevation | Tonal: surfaces lie on `surface` in the container tones. Place cards also carry elevation level 1 |
| Rings | `rings.action`, `rings.danger`, `rings.success`: a 3-point ring at 16 to 18 % around a code box with the focus, an error or an accepted value |
| Touch target | At least 44 × 44 |

## Type

Plus Jakarta Sans for titles, Inter for everything else, numbers included. In Sinhala and Tamil the whole app uses Noto Sans Sinhala or Noto Sans Tamil, which also contain Latin letters and digits. All are under the SIL Open Font License, come from `@expo-google-fonts` and are part of the app: nothing is downloaded. Only the weights below are bundled.

Paper's text styles use the same faces: display and headline styles the title face, titles and labels the label face, body styles the body face. React Native has no font fallback lists. So the classes name roles, `font-title` and so on, which are CSS variables. `FontScope` at the root sets them for the language shown, and NativeWind resolves them when a text is drawn.

| Role class | English | Sinhala, Tamil |
| --- | --- | --- |
| `font-title` | Plus Jakarta Sans 700 | Noto 600 |
| `font-heading` | Plus Jakarta Sans 600 | Noto 600 |
| `font-body` | Inter 400 | Noto 400 |
| `font-medium` | Inter 500 | Noto 500 |
| `font-label` | Inter 600 | Noto 600 |

| Size class | Size / line | Use |
| --- | --- | --- |
| `text-display` | 64 / 72 | The temperature on the weather screen |
| `text-large` | 40 / 48 | The temperature on a weather card |
| `text-title` | 28 / 36 | Greeting, screen titles |
| `text-heading` | 20 / 28 | Section headers, place name |
| `text-body` | 16 / 26 | Text, inputs |
| `text-label` | 16 / 24 | Buttons, chips |
| `text-caption` | 14 / 20 | Secondary facts |
| `text-small` | 12 / 18 | Credits, hints |

Text scales with the system setting up to 1.3 without clipping. Larger settings are capped in fixed-height controls only.

## Components

All in `src/components/ui`. They know tokens and props, never data or translations.

| Component | Notes |
| --- | --- |
| `PlaceCard` | Material 3 card with elevation 1: the photo with the heart, then name, district and the rating on a tertiary chip. The heart lies beside the card's button, so that screen readers reach both. A saved heart is filled white |
| `Panel` | A flat container in three tones: `photo` (dark, on photos), `surface` (an outlined card on the screens) and `sky` (dark, on the colours of the weather). Each tone's colour alone gives enough contrast |
| `Backdrop` | The background of a screen, first inside its root view: `screen` (surface) or `welcome` (a tone darker) |
| `SkyBackground` | The colour of the weather. A new colour fades in over 600 ms, at once with reduced motion |
| `Photo` | Falls back to a neutral gradient without a photo or when loading fails |
| `IconCircleButton` | `glass` on photos, `plain` (a tonal icon button) on the surfaces, `sky` on the colours of the weather. With `isOn` it is a switch |
| `SearchBar` | The Material 3 search bar: a pill in `surface-container-high` with a search icon and a filter button. Button on the home screen, text field on the search screen |
| `FilterChip` | A filter chip, announced as a radio button of a group. Outlined, or tonal with a check mark when chosen |
| `TextTabs` | Primary tabs: the active label in `primary` with an indicator below it |
| `ExpandableText` | Fades out until "Read more" |
| `BottomSheet` | A sheet in `surface-container-low` with a drag handle. Closes with its button, a tap outside, or the back action |
| `PlaceRow` | Compact line of a place for lists |
| `TextField`, `ToggleRow` | Paper's outlined text field, whose label moves into the border, with hint and error; a row with Paper's switch that can be tapped as a whole |
| `SectionHeader`, `StatChip` | The action of a header is a text button; a stat chip has its icon in a `primary-container` circle |
| `SegmentedControl` | The segmented buttons of Material 3: outlined segments, the chosen one tonal with a check mark |
| `FadeIn` | New content rises by 12 points and appears within 280 ms, at once with reduced motion |
| `Logo` | At sign-in and under Profile, About. Always from the outlines, never typed as text. The name is Montserrat Bold, unchanged by the move to Plus Jakarta Sans |
| `Avatar` | Photo, initials, or a neutral symbol, on `primary-container` |
| `ListRow` | Icon in a `primary-container` circle, two lines and an arrow, on `surface-container-low`. For lists and for links to other screens |
| `ConfirmSheet` | Before something that cannot be undone. The button names the action. `isDestructive` makes it red |
| `OfflineFrame` | Dark line above every screen while there is no connection |
| `PrimaryButton` | A filled pill in `primary`, also outlined, as `secondary`, and red, as `danger`. Red is kept for deleting the account, so that it stays a warning. Disabled buttons turn neutral, as Material 3 asks |
| `OtpInput` | A code with one box per digit, typed into one hidden field: typing moves on, backspace empties the box before the caret, a pasted code fills all boxes, and phones offer the code (`oneTimeCode` on iOS, `sms-otp` for the autofill service on Android). The active box has a blue ring and a blinking caret; a wrong code turns the boxes red and shakes them once; an accepted one turns them green. Screen readers read the one field, its value and the hint or error. With reduced motion the caret stands still and nothing rolls or shakes |
| `GoogleButton` | In the sign-in feature, an outlined pill. Google's rules require its logo in the original colours and no other icon |
| `TabBar` | The navigation bar of Material 3 in `surface-container`: icon and name for every tab; the active icon sits in a `secondary-container` pill. Long names shrink to at most 75 % instead of wrapping: the longest Tamil names need about 80 % on a phone 375 points wide. Browsers cannot shrink text, so there they are cut off |
| `Skeleton`, `EmptyState`, `ErrorState` | See below. The icon of a message sits in a `primary-container` circle, or `error-container` for an error |

Icons come from Lucide (ISC licence), one import each in `icons.ts`.

### Weather

The weather feature has its own icons, 12 animations of [Meteocons](https://github.com/basmilius/meteocons) (MIT licence, notice in `assets/weather`), drawn by Lottie. In a browser, still Lucide icons take their place.

| Part | Notes |
| --- | --- |
| `WeatherCard` | A card in the colour of the weather: place, temperature, sky, high and low, and the large icon. A tap opens the weather. Without a forecast it is one line on a panel that asks again after a tap, because the rest of the screen works without it |
| `WeatherSheet` | A full screen in the colour of the weather (`skyOf`: rain, night, cloudy or sunny): now in large type, 24 hours, facts in two columns, up to 7 days, on `sky` panels. A bar compares the temperatures of the days. All text is `on-dark`, which keeps 4.5:1 on every colour |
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

150 to 300 ms, only to explain a change; the colour of the weather fades over 600 ms. Pressed elements show the Material 3 ripple. With reduced motion switched on, movement is replaced by an immediate change. Only three things move endlessly: the slow pulse of `Skeleton`, the large weather icon while its screen is open, and the picture of the intro page in view. The intro waits for the system's answer about reduced motion before anything moves. Weather icons in lists move once or not at all.

Animate with `Animated` from React Native, started in an effect. Do not use the classes `animate-*` and `transition-*`: NativeWind 4 starts them while React renders, and Reanimated warns about it at every render. An `Animated.View` takes styles only: in browsers its classes have no effect, so they go on a view inside. ESLint checks this.

## Accessibility

- Every icon button has a label, and a toggle announces its state.
- Colour is never the only signal.
- Drag to reorder always has "move up" and "move down" as an alternative.
- A route is text: stops, times and distances. The map is in Google Maps or Waze.
- Places and routes of the map provider carry `MapCredit`: two underlined links in `on-surface-variant`, each at least 44 high, not translated.
- Travel times always carry the label "Estimate without live traffic".
- Names wrap instead of being cut off, and a section's action moves to its own line if both do not fit. Tamil words are up to twice as long as English ones.
- Errors and a lost connection are read aloud when they appear.
- States are written as `aria-checked`, `aria-selected`, `aria-busy` and so on. React Native understands them on all platforms, browsers do not understand `accessibilityState`.

**Verified** on 2026-12-17 in Chromium with axe-core on 18 views (its rules for WCAG 2 A and AA), in all three languages, and at 360 points with text 1.3 times as large, later also on the six views of deleting the account: every control is at least 44 × 44, and only the hint of the search bar is shortened. One finding remains in browsers only: React Native for Web gives sheets no name. The route screen was checked again on 2026-12-21 in Chromium at 360 points in Tamil with nine stops, by measuring its controls and by eye, without axe-core. After the redesign, on 2026-12-22, axe-core checked ten views in each language in Chromium at 360 points (home, saved, profile, trips, trip, search, offline guides, sign-in, place details, weather), with the rules of WCAG 2.0 and 2.1 A and AA. Its WCAG 2.0 rules find nothing. The rule for a visible label in the name (2.5.3) flags cards and rows whose name joins their texts with commas, "Offline guides, Places, …" against the visible "Offline guides Places, …": the words are all there, in order. **Not run:** TalkBack and VoiceOver.

## Screenshots

Taken from Expo web in mock mode, in Chromium, 430 points wide. They show the app as it is, not a target. All were taken again on 2026-12-23 after the Material 3 redesign.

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
