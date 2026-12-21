# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Nothing has been released yet.

## [Unreleased]

### Added

- Build profiles for a first test on an Android phone (`eas.json`): `preview` in mock mode and `development` for a laptop in the same network, which alone may use plain HTTP. With a test plan to fill in.
- Repository created with one bootstrap commit made directly on `main` (`chore: initialize repository`), because an empty repository has no branch to open a pull request against. Every later change goes through a task branch and pull request.
- Governance, architecture, design system, and testing and quality documents.
- Expo SDK 58 project with strict TypeScript, Expo Router, NativeWind 4, design tokens, fonts, validated configuration, tests and CI.
- Typed API client with problem-details errors and time limit, TanStack Query settings, and a mock mode that answers from fixtures.
- Shared components: search bar, chips, place card, glass panel, buttons, tab bar, loading, empty and error states.
- Home screen with bottom tabs: places around the user or Kandy, filters, favourites, location permission after a tap, and texts in English, Sinhala and Tamil.
- Place details with facts, tips and distance, a screen for places from Google with the required credit, and the in-memory trip draft.
- Search in our own places and through Google, with recent searches on the device and filters for category and distance.
- Trip planner with up to 10 stops sorted by dragging, best order, routes with estimated arrival times, and links to Google Maps and Waze.
- Sign-in with a code by email or with Google through Supabase, session in SecureStore that survives a start without a connection, profile with a name, and invitations to sign in on the Trips, Saved and Profile tabs.
- Saved places and trips that work without a connection and are uploaded later, offline guides with places, tips and photos, and a line that shows a missing connection. Mock mode refuses guests where the API does.
- Choice between English, Sinhala and Tamil on the Profile tab, a screen for crashes, error reports (Sentry) and anonymous statistics (PostHog) that are off without keys, and corrections for screen readers, large text and small screens.
- Review kit for native speakers of Sinhala and Tamil: a table of all texts with screen, context and limits, a guide with pictures, and a strict import.
- Links to the terms of use and the privacy policy at sign-in and under Profile, About, which also shows the version. Draft of the store listing.
- Deleting the account under Profile, Settings, with a code by email and a last question. It also empties the device.

### Changed

- The map and the navigation are in Google Maps, opened by links that need no key: the whole trip, parts of a long trip, or one stop after the other. The links carry coordinates only, no longer place IDs.
- Travel times are requested without live traffic and labelled "Estimate without live traffic". The app shows one route; other routes are in Google Maps.

### Removed

- The Google map inside the app with its traffic colours, the library `react-native-maps`, and the settings `GOOGLE_MAPS_ANDROID_KEY` and `GOOGLE_MAPS_IOS_KEY`. This needs a new native build.

### Fixed

- A daily limit is explained instead of counting down thousands of seconds.
