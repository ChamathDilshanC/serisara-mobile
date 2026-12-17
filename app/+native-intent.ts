/**
 * @file +native-intent.ts
 * @description Decides what happens to links that open the app.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module app/+native-intent
 */
/**
 * The way back from Google sign-in is handled by the code that opened the browser window. Android
 * also reports it as a link, which would open a screen on top of the sign-in.
 *
 * @returns The path to open, or null to stay on the current screen.
 */
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  if (!/^serisara:\/\/\/?auth(?:[/?#]|$)/.test(path)) return path;
  return initial ? '/sign-in' : null;
}
