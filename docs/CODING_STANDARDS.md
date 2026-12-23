# Coding standards

## Files

- Every substantial source file starts with a header: `@file`, `@description`, `@author`, `@created`, `@lastModified`, `@module`. Generated files, fixtures, translations and tool configuration of a few lines have none.
- Components are `PascalCase.tsx`, everything else `camelCase.ts`. Tests sit in `__tests__` next to the code. Nothing under `app/` is a test, because every file there becomes a route.
- Import from `@/…`, which is `src/`. Other features are used through their `index.ts` only.

## TypeScript

- Strict, with checked index access. No `any`, no non-null assertion, no type assertion without a comment.
- Types of API data come from the generated schema, never from hand-written copies.
- Exported functions, hooks and components have TSDoc where the name does not say everything.

## React

- Function components and hooks. Props are typed inline or as `<Name>Props`.
- Data loading lives in feature hooks. A component gets data through props or a feature hook, never through `fetch`.
- Derive values during rendering. An effect only synchronises with something outside React.
- Memoise list items and the callbacks they receive; elsewhere only after measuring.

## Styling

- NativeWind classes with tokens from the [design system](DESIGN_SYSTEM.md). Use `style` only for values known at run time and for shadows.
- No literal colours, radii or font sizes in components.
- Build pressable components on `Ripple`, the touchable of React Native Paper with NativeWind classes, and give them the accessibility role they need. Paper components with a fixed role, such as `Button`, are used only where that role fits.

## Text

- Every visible text is a key in `src/lib/i18n/locales`. All three languages have the same keys; a test checks it.
- Sinhala and Tamil texts need a review by a native speaker. After every change of a text, run `npm run i18n:export`, which updates the [review table](../i18n-review/README.md). A new group of texts is described in `scripts/i18nContext.ts`.

## Errors and logging

- Map every API error to a message a user can act on. Show the request ID for unexpected ones.
- No `console.log`. Never log tokens, positions, search text, or names of places and stops.
