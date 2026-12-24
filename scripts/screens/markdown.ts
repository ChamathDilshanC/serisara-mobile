/**
 * @file markdown.ts
 * @description The page that lists every screen of the gallery: an index with what each screen does,
 *   then the pictures by group, two in a row. Pure, so that it is tested without a browser.
 * @author ChamathDilshanC
 * @created 2026-12-24
 * @lastModified 2026-12-24
 * @module scripts/screens/markdown
 */
import { fileOf, groupsOf, numberOf, type Screen } from './catalogue.ts';
import { escapeHtml } from './frame.ts';

/** Width of a picture on the page, so that two fit next to each other on GitHub. */
const PICTURE_WIDTH = 400;

/** Address of the app repository, which keeps the pictures. */
export const APP_REPOSITORY = 'https://github.com/ChamathDilshanC/serisara-mobile';

export interface GalleryOptions {
  /**
   * Folder of the pictures as seen from the page: relative in the app repository, or a full
   * address when another repository shows them.
   */
  imageBase: string;
}

/** The anchor GitHub gives a heading. */
export function anchorOf(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^\w\- ]/g, '')
    .replaceAll(' ', '-');
}

function isRemote(base: string): boolean {
  return /^https?:\/\//.test(base);
}

/** Markdown would read a bar as the end of a table cell. */
function cell(text: string): string {
  return text.replaceAll('|', '\\|');
}

function introOf(screens: readonly Screen[], groups: number, imageBase: string): string[] {
  const made = isRemote(imageBase)
    ? `The pictures live in the app repository, [serisara-mobile](${APP_REPOSITORY}), which makes them with \`npm run screens\` and lists them in its own \`SCREENS.md\`.`
    : 'Run `npm run screens` after a change of a screen to make them again; the [design system](docs/DESIGN_SYSTEM.md#gallery-of-the-screens) explains how.';
  return [
    '# Screens',
    '',
    `Every screen of the Serisara app in the order of a first trip: ${screens.length} screens in ${groups} groups. Each picture shows the screen in a phone, with its name and what it does.`,
    '',
    'The screenshots come from the browser build of the app in mock mode: made-up trips and weather, a position in Kandy, and photos from Wikimedia Commons with their credits. The status bar and the phone are drawn around them. The Sinhala and Tamil texts still need a review by native speakers.',
    '',
    made,
    '',
  ];
}

/**
 * Builds the gallery page.
 *
 * @param screens - The catalogue, in gallery order.
 * @returns Markdown with an index table and the pictures grouped under headings.
 */
export function galleryMarkdown(screens: readonly Screen[], { imageBase }: GalleryOptions): string {
  const groups = groupsOf(screens);
  const pathOf = (screen: Screen) => `${imageBase}/${fileOf(screen)}`;
  const lines = introOf(screens, groups.length, imageBase);

  lines.push('| # | Screen | Group | What it does |', '| --- | --- | --- | --- |');
  for (const screen of screens) {
    lines.push(
      `| ${numberOf(screen)} | [${cell(screen.title)}](${pathOf(screen)}) | [${screen.group}](#${anchorOf(screen.group)}) | ${cell(screen.description)} |`,
    );
  }

  for (const [group, members] of groups) {
    lines.push('', `## ${group}`, '', '<p>');
    for (const screen of members) {
      const alt = escapeHtml(`${screen.title}. ${screen.description}`);
      lines.push(`  <img src="${pathOf(screen)}" width="${PICTURE_WIDTH}" alt="${alt}">`);
    }
    lines.push('</p>');
  }
  return `${lines.join('\n')}\n`;
}
