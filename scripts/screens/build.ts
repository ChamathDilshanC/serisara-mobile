/**
 * @file build.ts
 * @description Makes the gallery of the screens: exports the browser build in mock mode, takes a
 *   screenshot of every screen, puts each into a tilted phone with its name and description, and
 *   writes docs/screens and SCREENS.md. Run it with "npm run screens".
 *
 *   With "--markdown <file> --image-base <address>" it writes only the list, for a repository that
 *   shows the pictures from here, such as the main repository.
 * @author ChamathDilshanC
 * @created 2026-12-24
 * @lastModified 2026-12-24
 * @module scripts/screens/build
 */
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { chromium } from 'playwright';
import sharp from 'sharp';

import { captureScreens } from './capture.ts';
import { fileOf, GALLERY_DIR, numberOf, SCREENS } from './catalogue.ts';
import { frameHtml, PAGE, type FrameFonts } from './frame.ts';
import { galleryMarkdown } from './markdown.ts';
import { exportWeb, giveSafeAreas, serveFolder } from './webBuild.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const LIST_FILE = 'SCREENS.md';

function dataUrl(path: string, type: string): string {
  return `data:${type};base64,${readFileSync(path).toString('base64')}`;
}

/** The brand fonts of the app, from its own packages. */
function readFonts(): FrameFonts {
  const font = (path: string) =>
    dataUrl(join(ROOT, 'node_modules', '@expo-google-fonts', path), 'font/ttf');
  return {
    heading: font('plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf'),
    body: font('inter/400Regular/Inter_400Regular.ttf'),
    bodyStrong: font('inter/600SemiBold/Inter_600SemiBold.ttf'),
  };
}

/**
 * Compresses without loss. The browser writes PNG quickly rather than small; this saves about a
 * tenth, and every version of a picture stays in the history. A palette of 256 colours would save
 * two thirds, but leaves blotches in the soft gradients of the background.
 */
async function compress(png: Buffer): Promise<Buffer> {
  return sharp(png).png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();
}

/** Puts every screenshot into its frame and writes the pictures of the gallery. */
async function frameScreens(rawDir: string, galleryDir: string): Promise<void> {
  const fonts = readFonts();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: PAGE.width, height: PAGE.height },
      deviceScaleFactor: PAGE.scale,
    });
    for (const screen of SCREENS) {
      const html = frameHtml({
        screenshot: dataUrl(join(rawDir, `${screen.id}.png`), 'image/png'),
        number: numberOf(screen),
        group: screen.group,
        title: screen.title,
        description: screen.description,
        statusBar: screen.statusBar,
        fonts,
      });
      await page.setContent(html, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      writeFileSync(join(galleryDir, fileOf(screen)), await compress(await page.screenshot()));
      process.stdout.write(`  ${fileOf(screen)}\n`);
    }
  } finally {
    await browser.close();
  }
}

/** Removes pictures of screens that left the catalogue or were renumbered. */
function removeStale(galleryDir: string): void {
  const current = new Set(SCREENS.map(fileOf));
  for (const name of readdirSync(galleryDir)) {
    if (name.endsWith('.png') && !current.has(name)) rmSync(join(galleryDir, name));
  }
}

async function buildGallery(): Promise<void> {
  const workDir = mkdtempSync(join(tmpdir(), 'serisara-screens-'));
  const webDir = join(workDir, 'web');
  const rawDir = join(workDir, 'raw');
  const galleryDir = join(ROOT, GALLERY_DIR);
  mkdirSync(rawDir);
  mkdirSync(galleryDir, { recursive: true });
  try {
    process.stdout.write('Exporting the browser build in mock mode\n');
    exportWeb(ROOT, webDir);
    giveSafeAreas(webDir);
    const served = await serveFolder(webDir);
    const browser = await chromium.launch();
    try {
      await captureScreens(browser, served.url, rawDir);
    } finally {
      await browser.close();
      await served.close();
    }
    process.stdout.write('Framing\n');
    await frameScreens(rawDir, galleryDir);
    removeStale(galleryDir);
    writeFileSync(join(ROOT, LIST_FILE), galleryMarkdown(SCREENS, { imageBase: GALLERY_DIR }));
    process.stdout.write(`Wrote ${GALLERY_DIR} and ${LIST_FILE}\n`);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

const { values } = parseArgs({
  options: { markdown: { type: 'string' }, 'image-base': { type: 'string' } },
});
if (values.markdown) {
  const imageBase = values['image-base'];
  if (!imageBase) throw new Error('--markdown needs --image-base, the address of docs/screens.');
  writeFileSync(values.markdown, galleryMarkdown(SCREENS, { imageBase }));
  process.stdout.write(`Wrote ${values.markdown}\n`);
} else {
  await buildGallery();
}
