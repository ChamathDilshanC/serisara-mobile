# Design system

The visual direction of the app. All values are **Proposed**: they were measured from two reference screenshots, adjusted for contrast. The maintainer approved the logo and the font of the headings on 2026-12-21; the main repository's [brand guide](https://github.com/ChamathDilshanC/serisara/blob/main/docs/BRAND.md) describes both.

The screenshots in [design/reference](design/reference) are **style references only**. Their photos, avatar, names and texts are not Serisara's and must not appear in the app. The app uses its own photos from Supabase Storage and a neutral gradient where none exists.

## From reference to Serisara

| Element | Reference | Serisara |
| --- | --- | --- |
| Background | White, generous space | White. A dark theme is Proposed for later |
| Greeting | "Hi, David", grey line below | Name of the user, "Explore Sri Lanka" |
| Search | Outlined pill with a divider and a filter icon | Opens the search screen; the filter opens a sheet |
| Section header | Bold title, grey "View all" | The same, reused on all screens |
| Filter chips | Active near-black with a soft shadow, inactive very light | Popular, Nearby, Hidden gems, Latest |
| Place card | Tall photo card, heart in a translucent circle, dark glass panel with name, place and rating | The same. No rating is shown for a place without reviews |
| Tab bar | Outlined icons; the active one is filled, with a red dot below | Home, Explore, Trips, Saved, Profile |
| Details hero | Large rounded photo, two circle buttons, glass panel with a fact on the right | The fact is the distance from you. Serisara sells nothing, so no screen shows an amount of money |
| Tabs | Bold active, grey inactive | Overview, Details, Tips |
| Stat chips | Duration, weather, rating | Visit time, category, rating. The weather has its own card above the tabs |
| Body text | Grey, fading out at the bottom | The same, with "Read more" |
| Main button | Full-width near-black pill with a paper plane | "Add to trip". A secondary button opens directions. No booking |

## Colours

Defined in `src/theme/tokens.js` and used as Tailwind classes. Contrast ratios are calculated by a unit test.

| Token | Value | Use | Contrast |
| --- | --- | --- | --- |
| `ink` | `#2F2F2F` | Titles, active chip, icons | 13.4 on white |
| `ink-strong` | `#1B1B1B` | Main button, details title | 17.2 on white |
| `muted` | `#6B6B6B` | Secondary text | 5.3 on white |
| `line` | `#D2D2D2` | Borders, dividers | Decorative |
| `surface` | `#FFFFFF` | Background | |
| `surface-soft` | `#F6F6F6` | Inactive chips, stat icons | `muted` on it: 4.9 |
| `surface-strong` | `#E6E6E6` | Loading shapes | Decorative |
| `accent` | `#E5383B` | Active tab dot, saved heart on white, border of a field with an error | 4.2 on white, for icons and large text |
| `danger` | `#C62828` | Error texts, button that deletes the account | 5.6 on white, and white on it |
| `sky-day`, `sky-night` | `#A9CBEA`, `#3D5277` | Behind the animated weather icons, whose white clouds cannot be seen on white | Decorative, the weather is always written beside the icon |
| `glass` | `rgba(16, 24, 32, 0.66)` | Panels on photos | White on it: at least 5.7 on any photo |
| `glass-button` | `rgba(47, 47, 47, 0.56)` | Circle buttons on photos | White icon: at least 3.4 on any photo |

**Changed from the reference on purpose:** its grey text (`#888888` on white, 3.5) and inactive chips (`#C4C4C4` on `#FBFBFB`, 1.7) are too faint to read for many people. The accent red (`#FF4A4A`) is darker here for the same reason.

## Shape, space and depth

| Scale | Values |
| --- | --- |
| Radius | `tile` 8, `panel` 16, `chip` 20, `card` 28, `pill` 999 |
| Spacing | 4, 8, 12, 16, 24, 32, 48. Screen margin 24 |
| Elevation | One soft shadow for cards and the active chip |
| Blur | Intensity 30 behind glass panels. The `glass` colour alone already gives enough contrast, so blur is decoration |
| Touch target | At least 44 × 44 |

## Type

Company for titles, Inter for everything else. Both are part of the app, and nothing is downloaded. Company is a commercial font in `assets/fonts`, for which the maintainer has a licence; it has one weight, so never add a bold or italic class to it. Inter is under the SIL Open Font License and comes from `@expo-google-fonts`. Neither contains Sinhala or Tamil letters; the operating system's own fonts fill them in, as before. Line heights leave room for these taller scripts.

| Class | Size / line | Font | Use |
| --- | --- | --- | --- |
| `text-title` | 28 / 38 | Company | Greeting, screen titles |
| `text-heading` | 20 / 30 | Company | Section headers, place name |
| `text-body` | 16 / 26 | Inter 400 | Text, inputs |
| `text-label` | 16 / 24 | Inter 600 | Buttons, chips |
| `text-caption` | 14 / 20 | Inter 500 | Secondary facts |

Text scales with the system setting up to 1.3 without clipping. Larger settings are capped in fixed-height controls only.

## Components

All in `src/components/ui`. They know tokens and props, never data or translations.

| Component | Notes |
| --- | --- |
| `PlaceCard` | The heart lies beside the card's button, so that screen readers reach both. On photos a saved heart is filled white, because red on the grey circle is too faint |
| `GlassPanel`, `Photo` | `Photo` falls back to a neutral gradient without a photo or when loading fails |
| `IconCircleButton` | `glass` on photos, `plain` on white. With `isOn` it is a switch |
| `SearchBar` | Button on the home screen, text field on the search screen |
| `FilterChip` | One of a group, announced as a radio button. An icon in front is optional |
| `TextTabs` | Tabs made of words |
| `ExpandableText` | Fades out until "Read more" |
| `BottomSheet` | Closes with its button, a tap outside, or the back action |
| `PlaceRow` | Compact line of a place for lists |
| `TextField`, `ToggleRow` | Input with label, hint and error; switch whose whole row can be tapped |
| `SectionHeader`, `StatChip` | |
| `SegmentedControl` | Few short choices side by side. The highlight slides within 200 ms |
| `FadeIn` | New content rises by 8 points and appears within 220 ms, at once with reduced motion |
| `Logo` | At sign-in and under Profile, About. Always from the outlines, never typed as text |
| `Avatar` | Photo, initials, or a neutral symbol |
| `ListRow` | Icon, two lines and an arrow. For lists and for links to other screens |
| `ConfirmSheet` | Before something that cannot be undone. The button names the action. `isDestructive` makes it red |
| `OfflineFrame` | Dark line above every screen while there is no connection |
| `PrimaryButton` | Also outlined, as `secondary`, and red, as `danger`. Red is kept for deleting the account, so that it stays a warning |
| `GoogleButton` | In the sign-in feature. Google's rules require its logo in the original colours and no other icon |
| `TabBar` | Labels are read aloud, not shown |
| `Skeleton`, `EmptyState`, `ErrorState` | See below |

Icons come from Lucide (ISC licence), one import each in `icons.ts`.

### Weather

The weather feature has its own icons, 12 animations of [Meteocons](https://github.com/basmilius/meteocons) (MIT licence, notice in `assets/weather`), drawn by Lottie. In a browser, still Lucide icons take their place.

| Part | Notes |
| --- | --- |
| `WeatherCard` | Icon, temperature, sky, high and low. A tap opens the panel. Without a forecast it is one line that asks again after a tap, because the rest of the screen works without it |
| `WeatherSheet` | Now, 24 hours, facts, up to 7 days. A bar compares the temperatures of the days |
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

150 to 300 ms, only to explain a change. With reduced motion switched on, movement is replaced by an immediate change. Only two things move endlessly: the slow pulse of `Skeleton`, and the large weather icon while its screen is open. Weather icons in lists move once or not at all.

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

**Verified** on 2026-12-17 in Chromium with axe-core on 18 views (its rules for WCAG 2 A and AA), in all three languages, and at 360 points with text 1.3 times as large, later also on the six views of deleting the account: every control is at least 44 × 44, and only the hint of the search bar is shortened. One finding remains in browsers only: React Native for Web gives sheets no name. The route screen was checked again on 2026-12-21 in Chromium at 360 points in Tamil with nine stops, by measuring its controls and by eye, without axe-core. **Not run:** TalkBack and VoiceOver.

## Screenshots

Taken from Expo web in mock mode, in Chromium, 430 points wide. They show the app as it is, not a target. The pictures `filters`, `stop`, `offline-guides`, `offline`, `delete-account`, `delete-account-confirm` and `trip-tamil` are from before 2026-12-21 and still show the earlier font of the headings.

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
| Sinhala, Tamil | [home-sinhala.png](design/screenshots/home-sinhala.png), [trip-tamil.png](design/screenshots/trip-tamil.png) |

There is a short [brand guide](https://github.com/ChamathDilshanC/serisara/blob/main/docs/BRAND.md), but no Brand Book. Creating one needs an explicit request.
