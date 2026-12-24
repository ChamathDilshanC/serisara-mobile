# Design system

The visual direction of the app. On 2026-12-23 the maintainer chose **Material 3**, built with React Native Paper, in place of the frosted glass and skies approved on 2026-12-22: flat tonal surfaces, the colour roles of Material 3 made from the brand blue, pill buttons, a navigation bar with a tonal indicator, Plus Jakarta Sans and Inter. Later on 2026-12-23 the maintainer chose a new palette for it: white surfaces and four brand colours, with the buttons in `#1D6FF4`; the place cards became morphing cards in a moving row. The values are **Implemented** in `src/theme/tokens.js` and `src/theme/paper.ts`; the website uses the same colour roles, and the main repository's [brand guide](https://github.com/ChamathDilshanC/serisara/blob/main/docs/BRAND.md) describes both.

The screenshots in [design/reference](design/reference) are **style references only** for the layout of the screens. Their photos, avatar, names and texts are not Serisara's and must not appear in the app. The app uses its own photos from Supabase Storage and a neutral gradient where none exists.

## React Native Paper

`FontScope` at the root puts Paper's `PaperProvider` around the app, with the theme of `paperTheme()` for the script of the language shown, so Paper's components use the same colours and fonts as the `font-*` and colour classes. Paper asks for icons by name; the app answers with its own Lucide icons, and only for the few names Paper's components use.

The shared components are built on Paper's `TouchableRipple` (exported as `Ripple`, with NativeWind classes), which draws the Material 3 ripple and the state layers of pressed and hovered elements. `TextField` is Paper's outlined `TextInput` and `ToggleRow` uses Paper's `Switch`. Buttons, chips, tabs and the navigation bar are drawn by the app on the ripple, because they must say `aria-busy`, `aria-checked` or `aria-selected` to screen readers, which Paper's own buttons do not pass on.

## Colours

Four brand colours, chosen by the maintainer on 2026-12-23 from a Color Hunt palette, on white:

| Name | Value | Use |
| --- | --- | --- |
| `brand-deep` | `#1B4EF5` | Text on blue containers, the secondary role, the sunny sky. White on it 6.1 |
| `brand-blue` | `#3874FF` | Not used by the screens yet; a class for pictures and accents. White on it only 4.1: never under small text |
| `brand-sky` | `#5996FF` | The light end of photo placeholders. Decoration only |
| `brand-blossom` | `#F4CEFF` | The chosen chip, segment and tab: `secondary-container` |

The maintainer asked for buttons in `#2373F4`. White text on it reaches only 4.35, below the 4.5 that WCAG AA asks of normal text, so `primary` is `#1D6FF4`, the nearest blue of the same hue that passes (4.53); the maintainer agreed. The roles below are Material 3 colour roles, written by hand from these colours. They are Tailwind classes such as `bg-primary-container` or `text-on-surface-variant`. A unit test calculates the contrast of every pair that carries text.

Blue text in `primary` reaches 4.5:1 only on white (4.3 on `surface-container-low`). So screens and sheets are white, and the tinted containers carry only `on-surface` and `on-surface-variant` text, or blue icons, which need 3:1.

| Role | Value | Use | Contrast |
| --- | --- | --- | --- |
| `primary`, `on-primary` | `#1D6FF4`, `#FFFFFF` | Main buttons, links, the active field, small action icons | 4.5 |
| `primary-container`, `on-primary-container` | `#DDE7FF`, `#1B4EF5` | Icon circles, avatar, step numbers | 4.9 |
| `secondary-container`, `on-secondary-container` | `#F4CEFF`, `#4A1460` | Chosen chips and segments, the indicator of the navigation bar | 9.7 |
| `secondary` | `#1B4EF5` | Numbers of the stops between start and destination | White on it 6.1 |
| `tertiary`, `tertiary-container`, `on-tertiary-container` | `#146C3B`, `#A1F5B7`, `#005229` | A code that was accepted | 7.3 on its container |
| `error`, `error-container`, `on-error-container` | `#BA1A1A`, `#FFDAD6`, `#93000A` | Error texts, the button that deletes the account, error icons | 6.5 on surface |
| `surface`, `on-surface`, `on-surface-variant` | `#FFFFFF`, `#171B26`, `#454B5B` | Screens, text, secondary text | 8.7 for secondary text |
| `surface-container-lowest` to `-highest` | `#FFFFFF`, `#F7F9FF`, `#F0F4FF`, `#E9EEFC`, `#E2E8F8` | Cards, sheets, the navigation bar, the search bar, loading shapes. A cool tint of the brand blue | 7.1 for secondary text on the darkest |
| `outline`, `outline-variant` | `#737A8C`, `#C9D0E0` | Borders of outlined buttons and chips, dividers | 4.3 for outline |
| `inverse-surface`, `inverse-on-surface`, `inverse-primary` | `#2C3040`, `#EFF2FB`, `#A9C4FF` | Kept for snackbars and the website | |
| `stop` | `#E5383B` | The stop dot of the logo, the last stop of a route. Never text | 4.2 on white, for shapes only |
| `photo-scrim`, `photo-button` | `rgba(12, 24, 40, 0.68)`, `rgba(47, 47, 47, 0.56)` | Text panels and circle buttons on photos | White at least 4.5 and 3.4 on any photo |
| `sky-container`, `sky-outline` | `rgba(9, 24, 48, 0.26)`, white at 22 % | Panels on the colours of the weather | White at least 4.5 |
| `on-dark`, `on-dark-muted` | `#FFFFFF`, `#E3E9FA` | Text on photos and on the colours of the weather | |

The weather has one flat colour per sky, a colour by content in the sense of Material 3:

| Name | Colour | Use |
| --- | --- | --- |
| `skies.sunny` | `#1B4EF5` | Weather by day, clear or partly cloudy |
| `skies.cloudy` | `#56616E` | Cloudy and fog |
| `skies.rain` | `#364353` | Rain and thunderstorms |
| `skies.night` | `#18285A` | Clear nights |

`ripples` holds the pressed state layers: the content colour at 12 %. `placeholder` is the gradient from `brand-sky` to `brand-deep` that stands in for a missing photo. `cardScrim` darkens the top and the bottom of a photo on a place card, where its texts stand, and `creditShade` the corner of the credit. `illustration` holds the colours of the pictures of the intro: the glow, the road, the tiles of a temple and of nature, sun, cloud and rain, and `#C9D8FF` for the page dots that are not current. They are decoration only: no text stands on them, and the current dot is `primary`, wider, and named for screen readers.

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
| `text-display` | 56 / 64 | The temperature on the weather screen |
| `text-large` | 34 / 42 | The temperature on a weather card |
| `text-title` | 24 / 32 | Greeting, screen titles |
| `text-heading` | 18 / 26 | Section headers, place name |
| `text-body` | 15 / 24 | Text, inputs |
| `text-label` | 15 / 22 | Buttons, chips |
| `text-caption` | 13 / 19 | Secondary facts |
| `text-small` | 12 / 17 | Credits, hints |

On 2026-12-23 the maintainer asked for smaller text: every size above `text-small` became one to eight points smaller. Body text stays at 15, the smallest size that is still comfortable to read on a phone.

Text scales with the system setting up to 1.3 without clipping. Larger settings are capped in fixed-height controls only.

## Components

All in `src/components/ui`. They know tokens and props, never data or translations.

| Component | Notes |
| --- | --- |
| `MorphCard` | A card that turns from a photo with its texts into an article. At rest the photo fills the card: name, a subtitle and the credit at the top, a "Details" pill at the top right, up to four facts at the bottom. Opened, the photo shrinks into a frame at the top with arrows, dots and the credit for more photos and a slot for a heart, and the texts move below it in dark ink, with a description and a full-width button. Built after the reading-morph-card of 21st.dev, redrawn with Reanimated for React Native: one progress value drives every layer, the texts exist twice, light inside the photo and dark below it, so that they change colour where the photo's edge passes. Takes 520 ms, at once with reduced motion. The parent owns the open state, so that a list keeps one card open. The whole card is one button, announced as expanded or collapsed; its button and the photo controls are their own |
| `ActionBar` | The bar at the bottom of a screen with its main action, below the content instead of over it. Centred at its own width, like the extended floating button of Material 3, or across the width |
| `Panel` | A flat container in three tones: `photo` (dark, on photos), `surface` (an outlined card on the screens) and `sky` (dark, on the colours of the weather). Each tone's colour alone gives enough contrast |
| `Backdrop` | The white background of a screen, first inside its root view. Sign-in and the intro use it too, since 2026-12-23 without a tint |
| `SkyBackground` | The colour of the weather. A new colour fades in over 600 ms, at once with reduced motion |
| `Photo` | Falls back to the `placeholder` gradient without a photo or when loading fails |
| `IconCircleButton` | `glass` on photos, `plain` (a tonal icon button) on the surfaces, `sky` on the colours of the weather. With `isOn` it is a switch |
| `SearchBar` | The Material 3 search bar: a pill in `surface-container-high` with a search icon and a filter button. Button on the home screen, text field on the search screen |
| `FilterChip` | A filter chip, announced as a radio button of a group. Outlined, or tonal with a check mark when chosen |
| `TextTabs` | Primary tabs: the active label in `primary` with an indicator below it |
| `ExpandableText` | Fades out until "Read more" |
| `BottomSheet` | A white sheet (`surface-container-lowest`) with a drag handle. Closes with its button, a tap outside, or the back action |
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

### Popular places

| Part | Notes |
| --- | --- |
| `PlaceMarquee` | Up to 12 places as `MorphCard`s, 78 % of the width and at most 340 points wide, in a row that moves by itself at 26 points a second and starts again without a seam. It stops while a finger is on it and for 3 seconds after, while a card is open, and while the screen is not in view. It stands still with reduced motion or a screen reader, with one place, or when all cards fit: then it is a row to scroll by hand. The second copy that closes the loop is hidden from screen readers |
| Facts | Rating ("New" without one), the time of a visit and the distance. The kind of the place follows the district in the subtitle, because a fourth fact does not fit a phone |
| Photos | The card at rest shows the first photo of the list. When it opens, it loads the place's photos once and offers them with arrows and dots. The heart is in the frame of the open card |
| `PhotoCredit` | Every photo from Wikimedia Commons carries the name of its author and its licence, as the licences ask: as text on the card at rest, and as a link to the page of the file in the open card. A failed link shows `LinkNotice` |

### Trips

The title stays at the top; the action of the screen sits in an `ActionBar` at the bottom, within reach of the thumb. On Trips, "Plan a trip" or "Continue planning" is centred at its own width above the navigation bar, and an empty list or the sign-in message is centred in the free space. In the planner, "Show route" stays in view however many stops there are; "Save trip" follows the options. On Explore, the question of where to explore and its two buttons are centred as well.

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

150 to 300 ms, only to explain a change; the colour of the weather fades over 600 ms. Pressed elements show the Material 3 ripple. With reduced motion switched on, movement is replaced by an immediate change. Only four things move endlessly: the slow pulse of `Skeleton`, the large weather icon while its screen is open, the picture of the intro page in view, and the row of popular places on the home screen (see below). The intro waits for the system's answer about reduced motion before anything moves. Weather icons in lists move once or not at all.

Animate with `Animated` from React Native, started in an effect, or with Reanimated where a gesture or many layers follow one value, as in `MorphCard` and the row of places. Do not use the classes `animate-*` and `transition-*`: NativeWind 4 starts them while React renders, and Reanimated warns about it at every render. An `Animated.View` takes styles only: in browsers its classes have no effect, so they go on a view inside. ESLint checks this.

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

Taken from Expo web in mock mode, in Chromium, 430 points wide. They show the app as it is, not a target. All were taken again on 2026-12-23 after the Material 3 redesign, and again the same day with the new palette, the morphing place cards and the action bar.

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

## Gallery of the screens

**Implemented.** [SCREENS.md](../SCREENS.md) shows every screen in a tilted phone with its name and what it does: 28 pictures of 1024 × 1536 pixels in [docs/screens](screens/), in seven groups. The main repository shows the same pictures in its own `SCREENS.md`. Unlike the screenshots above, they are made by a script:

```bash
npx playwright install chromium   # once per computer
npm run screens                   # about three minutes
```

The script in [scripts/screens](../scripts/screens/) does this:

1. It exports the browser build in mock mode and does not read `.env`, so that no address or key of a real backend gets into it.
2. Expo Router gives a browser no safe areas. The script gives the build those of an iPhone with a 6.7-inch display instead: 59 points at the top, 34 at the bottom.
3. Playwright opens it in Chromium at 430 × 932 points, three times as sharp, and goes through it like a traveller: the intro, sign-in with the demo code, saving places, planning a trip from Explore, its route, and the loss of the connection. The clock starts on Saturday, 26 December 2026, at 08:30 in Colombo, the position is the centre of Kandy, and motion is reduced, so that the moving row of places and the intro stand still. The photos come from Wikimedia Commons, so the script needs the internet.
4. Each screenshot goes into a phone drawn in HTML and CSS, with the status bar that the app leaves to the system. sharp compresses the pictures without loss; a palette of 256 colours would leave blotches in the background.

Names, groups and descriptions live in [catalogue.ts](../scripts/screens/catalogue.ts); a description must fit in two lines. Run the script again in the branch that changes how a screen looks. Every new version of a picture stays in the history of the repository, so not for every small change. The tests fail when `SCREENS.md` or the set of pictures does not match the catalogue.

Limits: the pictures show the browser build, not a phone. Layout, colours and fonts are the same; the weather icons stand still, and a pointer left over a filled button would hide its colour, which the script avoids. **Verified** on 2026-12-24 in Chromium 161 by looking at all 28 pictures. No phone was used.

The [Brand Book](https://github.com/ChamathDilshanC/serisara/blob/main/docs/BRAND_BOOK.md) and the short [brand guide](https://github.com/ChamathDilshanC/serisara/blob/main/docs/BRAND.md) are in the main repository. Change the Brand Book only on an explicit request.
