# Testing strategy

| Level | Scope | Tool |
| --- | --- | --- |
| Unit | Mapping, formatting, stores, outbox rules, tokens and contrast | Jest |
| Component | States and interaction of shared components | React Native Testing Library |
| Screen | Loading, content, empty, error and offline of each screen | The same, in mock mode |
| Manual | Look, gestures, links to Google Maps and Waze, real device features | Browser, recorded in the pull request. On a phone with the [phone test plan](PHONE_TEST_PLAN.md) |
| End to end | Main workflows on a device | Maestro, **Proposed** |

- Tests query by role, label and text, as a user would, not by test ID.
- SQL runs for real, in the SQLite of Node.js (`__mocks__/expo-sqlite.ts`). Needs Node.js 22.13 or newer.
- The network is never used. Tests run the real client against mock mode or a stubbed `fetch`.
- Every API error type the app handles has a test.
- Reanimated 4 runs in Jest through its own resolver (`resolver` in `jest.config.js`), which swaps the native parts for JavaScript. Shared values and animated styles behave as in the app; timing is not checked.
- Screens are checked with axe-core in a browser by hand when components change. It finds missing names and states, not bad wording.
- The script of the [gallery](DESIGN_SYSTEM.md#gallery-of-the-screens) walks through every screen in Chromium, but it is no test: it fails only when a button it needs is gone. Its catalogue, frame and list are tested in Jest.
- Never lower a threshold or weaken an assertion to get a green run.
