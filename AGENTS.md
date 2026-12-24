# AGENTS.md: Serisara - සැරිසරා mobile

Rules for working in `serisara-mobile`. The canonical policy is the main repository's [AGENTS.md](https://github.com/ChamathDilshanC/serisara/blob/main/AGENTS.md) (locally `../../AGENTS.md` when this repository is checked out as a submodule). Read it first: classification, branching, source headers, documentation synchronization, commits, pull requests, branch preservation, authorship, prohibited operations, Definition of Done and reporting all apply here unchanged. If you cannot open it, follow the essentials below and say so in your report.

## Essentials if the main policy is unavailable

- One branch per task: `<type>/<kebab-case>`. Never commit to `main`, force-push, rewrite history or delete a branch, before or after merging.
- Conventional Commits. Author is ChamathDilshanC with a confirmed email, set with `git config --local`. No co-author trailers, generated-by text or tool names.
- Stage explicit paths; never `git add .` or `git add -A`.
- Docs change in the same pull request as the code. Merge with `gh pr merge <n> --merge --delete-branch=false` after CI passes.
- Never commit secrets, publish a store build or an update, or use a paid service without explicit authorization. A Brand Book is created only on explicit request.

## Required reading

1. Main `AGENTS.md`, then this file
2. [README.md](README.md)
3. [docs/MOBILE_ARCHITECTURE.md](docs/MOBILE_ARCHITECTURE.md) and [docs/CODING_STANDARDS.md](docs/CODING_STANDARDS.md)
4. [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) before any UI work
5. [docs/TESTING_STRATEGY.md](docs/TESTING_STRATEGY.md) and [docs/QUALITY_GATES.md](docs/QUALITY_GATES.md)

## Boundaries

| Path | Responsibility | Must not |
| --- | --- | --- |
| `app/` | Routes: compose features, read parameters | Call `fetch`, hold business rules |
| `src/features/*` | Hooks, logic and components of one area | Import another feature's internals; use its `index.ts` |
| `src/components/ui` | Shared components without knowledge of data | Import from features or call hooks that load data |
| `src/lib` | API client, Supabase, storage, translations | Import from features or components |
| `src/stores` | Client state | Hold server data |
| `src/theme` | Design tokens | |

## Places and routes of the map provider (absolute)

They come from Geoapify and OpenStreetMap through our API. See [the architecture](docs/MOBILE_ARCHITECTURE.md#places-of-the-map-provider).

- Show `MapCredit` wherever a place or a route of the provider is shown. Both credits are links.
- Show our own places above those of the provider.
- Storing them is allowed. Still never write names, positions or search text to logs, analytics or error reports.
- Every request counts towards a daily limit: wait for a pause in typing, and never request in the background.

## Maps and navigation (absolute)

- No Google Maps SDK, Google Maps Platform API or Google Cloud key in the app. It draws no map.
- Google Maps and Waze are opened through links from `src/lib/navigation.ts`. A link carries coordinates only, never a place ID or a name.
- Open every link with `useOpenLink` and show `LinkNotice` when it fails. Never call `Linking.openURL` elsewhere.
- Travel times are always labelled as an estimate without live traffic.

## Other rules

- Only publishable values may start with `EXPO_PUBLIC_`; they end up in the app.
- Use design tokens. No colour, radius or font size literals in components.
- Every icon button has an `accessibilityLabel`; every touch target is at least 44 × 44.
- Every user-visible text comes from the translation files, in all three languages.
- `src/lib/api/schema.d.ts` is generated. Never edit it.
- `SCREENS.md` and `docs/screens/` are made by `npm run screens`. Never edit them by hand: change `scripts/screens/catalogue.ts` and run it again.
- Tests and CI use mock mode. They never call the network.
- Publishing a release builds an APK and puts it on a public page of the main repository. Publish one only when the maintainer asks; see [releasing](docs/RELEASING.md).
- Claim a visual check only for a platform it was really done on, and name that platform.
