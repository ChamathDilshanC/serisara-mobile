# Serisara - සැරිසරා mobile

Expo (React Native) app for Serisara, a Sri Lankan travel guide and multi-stop trip planner.

**Stack:** Expo, TypeScript, Expo Router, NativeWind, React Native Paper, Lottie, TanStack Query, Zustand, Supabase Auth, SQLite.

**[See every screen →](SCREENS.md)** 28 screens in a phone, each with its name and what it does.

## Status

| Phase | Content | State |
| --- | --- | --- |
| M1 | Project foundation and CI | Implemented |
| M2 | Typed API client and mock mode | Implemented |
| M3 | Design system components | Implemented |
| M4 | Home | Implemented |
| M5 | Place details | Implemented |
| M6 | Search | Implemented |
| M7 | Trip planner and routes. The map and the navigation are in Google Maps or Waze, opened by a link | Implemented |
| M8 | Sign-in | Implemented |
| M9 | Saved places and offline packs | Implemented |
| M10 | Languages, accessibility, performance | Implemented |
| M11 | Weather of a place | Implemented |
| M12 | Explore: places around an area with their weather, adding them to a trip | Implemented |
| M13 | Start time of a trip, weather at each stop | Implemented |
| M14 | Redesign: Montserrat and Inter, frosted glass, skies that follow the weather, all screens, the code of sign-in in boxes | Implemented |
| M15 | Intro of three pages at the first start, again from Profile | Implemented |
| M16 | Material 3 redesign with React Native Paper: colour roles from the brand blue, flat tonal surfaces, Plus Jakarta Sans and Inter, a navigation bar with a tonal indicator | Implemented |
| M17 | The brand palette on white with buttons in `#1D6FF4`, smaller text, popular places as morphing cards in a moving row with photos from Wikimedia Commons and their credits, the main action of Trips and the planner at the bottom | Implemented |

The Sinhala and Tamil texts **need a review by native speakers**; the [review kit](i18n-review/README.md) is ready. There is no store build, and the app has never talked to a hosted backend. Each release gets an APK in mock mode, built by Expo and downloadable from the [main repository](https://github.com/ChamathDilshanC/serisara/releases/latest); see [releasing](docs/RELEASING.md).

## Quick start

Needs Node.js 22.13 or newer.

```bash
npm ci
cp .env.example .env
npm run web        # in the browser
```

Mock mode accepts any email address with the code 123456. For the real thing, start the [backend](https://github.com/ChamathDilshanC/serisara-backend) with its local Supabase, set `EXPO_PUBLIC_API_MODE=live` and the Supabase key in `.env`, and read the sign-in emails at <http://127.0.0.1:55324>. In a browser, the API also needs `CORS_ALLOW_ORIGINS=http://localhost:8081`.

To try the app on an Android phone, with or without a laptop, follow the [phone test plan](docs/PHONE_TEST_PLAN.md). Expo builds the APK; no Android Studio is needed.

`npm run android` builds the native app and needs JDK 17 or 21 and the Android SDK; `npm run ios` needs a Mac with Xcode. The browser is a convenience for development, not a supported platform.

| Path | Content |
| --- | --- |
| `app/` | Routes |
| `assets/weather/` | Animated weather icons of Meteocons, MIT licence |
| `src/features/` | Hooks, logic and components per area |
| `src/components/ui/` | Shared components |
| `src/lib/` | API client, configuration, storage, translations |
| `src/stores/` | Client state |
| `src/theme/` | Design tokens |
| `scripts/`, `i18n-review/` | Table of all texts for native speakers, export and import |
| `scripts/screens/`, `docs/screens/`, `SCREENS.md` | The gallery of the screens and the script that makes it, `npm run screens` |

Folders appear with the phase that needs them.

## Documentation

| Document | Content |
| --- | --- |
| [Screens](SCREENS.md) | Every screen in a phone, with its name and what it does |
| [Architecture](docs/MOBILE_ARCHITECTURE.md) | Layers, state, offline, places of the map provider, links to navigation apps |
| [Design system](docs/DESIGN_SYSTEM.md) | Tokens, components, accessibility, how the gallery of the screens is made |
| [Coding standards](docs/CODING_STANDARDS.md) | Conventions |
| [Testing strategy](docs/TESTING_STRATEGY.md) | What is tested and how |
| [Quality gates](docs/QUALITY_GATES.md) | Commands and thresholds |
| [Phone test plan](docs/PHONE_TEST_PLAN.md) | Building the APK, connecting it to a laptop, list of tests to fill in |
| [Releasing](docs/RELEASING.md) | Versions, the APK of each release and where to download it, secrets of the workflow |
| [Store listing](docs/STORE_LISTING.md) | Draft of the texts and the data safety answers |

The API is described in [serisara-backend](https://github.com/ChamathDilshanC/serisara-backend), the product in the [main repository](https://github.com/ChamathDilshanC/serisara).

## Contributing

Read [AGENTS.md](AGENTS.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## License

No license has been chosen. All rights are reserved until one is added.
