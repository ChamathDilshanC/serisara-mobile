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
  screens --> map["Google map"]
  features -- "deep link" --> nav["Google Maps or Waze"]
```

The app never calls the paid map services itself. The API does, so that keys, limits and cost stay on the server.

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

The query cache is deliberately not persisted, because it can hold Google content.

## Google content

Google's terms, read on 2026-12-17, forbid storing its content. The backend's ADR 0002 has the sources.

| Content | In memory | On the device |
| --- | --- | --- |
| Place IDs from Google | Yes | Yes |
| Routes, times, suggestions, names, addresses, positions from Google | While a screen needs them | Never |
| Our places, tips, photos; what the user typed | Yes | Yes |

Consequences: routes need a connection, a saved stop at a Google place is stored as its ID and the user's own label, and its name is requested again when it is shown. Google allows positions to be kept for 30 days; the app does not use that, which makes a cleanup on the device unnecessary.

Google content is drawn on a Google map or shown with the text "Google Maps" beside it (`GoogleMapsCredit`). Queries for it have a `gcTime` of 0, so it is forgotten when its screen closes.

## API client

- Types are generated from the backend's OpenAPI document into `src/lib/api/schema.d.ts`. The main repository's contract workflow fails if they are out of date.
- Errors are RFC 9457 problem details and become one `ApiError` with type, status, request ID and retry time.
- `EXPO_PUBLIC_API_MODE=mock` replaces the network with fixtures typed from the same schema, so the app runs without a backend. The fixtures are part of every build, which costs a few kilobytes and keeps one code path.
- A request is given up after 20 seconds. Queries are repeated up to twice, and only for failures that can pass by themselves. A rate limit is never repeated automatically.

## Search

- Our own places are matched by name among the 50 most popular ones within the chosen distance. The API has no text search for them yet.
- Suggestions from Google are requested 300 ms after the last letter, from two letters on. All requests of a search and the request for the chosen place share one session token, so Google bills them together.
- Remembered on the device: our own places that were opened, and the words the user typed. A chosen suggestion is remembered as the typed words, not as Google's text.

## Trips and routes

```mermaid
flowchart LR
  place["Place screens"] -- "Add to trip" --> draft["Trip draft, in memory"]
  draft --> planner["Planner: order, stays, vehicle"]
  planner --> request["Route request, in memory"]
  place -- "Directions" --> request
  request --> screen["Route screen"]
  screen -- "POST /v1/routes/compute" --> api["API"]
  screen -- "stops" --> links["Google Maps, Waze"]
```

- A trip has at most 10 stops including start and destination. Alternatives exist only for a route without stops in between; that is a rule of Google.
- A route is requested when its screen opens and when the user taps "Refresh", because every request costs money. Nothing of the answer is stored.
- The stops reach the route screen through a store, not through route parameters, because parameters end up in links and histories.
- The map needs a native build with a key for its platform. Without one the Android map would close the app, so the screen then shows the route as text only. Browsers always get the text.
- Links hand over the stops only, never the route. Waze accepts one destination.

## Location

- Asked for only after a tap on "Use my location", and only while the app is open.
- Without it, or outside Sri Lanka, places around Kandy are shown, and the screen says so.
- Rounded to about 100 metres before it is sent to the API. Kept in memory only.

## Offline

Offline means our own places, tips and photos, and the stops of saved trips. Changes made offline go to an outbox and are sent in order once a connection is back. A create carries an `Idempotency-Key`, so a retry cannot duplicate a trip.

## Configuration

Read once in `app.config.ts` and `src/lib/env.ts`. Every variable is described in `.env.example`. Only publishable values are allowed in the app.

## Decisions that differ from the first plan

| Plan | Here | Why |
| --- | --- | --- |
| MMKV for key-value storage, and the query cache persisted in it | `expo-sqlite` key-value store, no persisted query cache | One native dependency less; persisting the cache would store Google content |
| Last route available offline | Routes need a connection | Google's terms |
