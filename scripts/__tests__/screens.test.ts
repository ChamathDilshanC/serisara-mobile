/**
 * @file screens.test.ts
 * @description The gallery of the screens: a sound catalogue, safe pages for the frames, and a list
 *   and pictures that match the catalogue.
 * @author ChamathDilshanC
 * @created 2026-12-24
 * @lastModified 2026-12-24
 * @module scripts/__tests__/screens
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  fileOf,
  GALLERY_DIR,
  groupsOf,
  MAX_DESCRIPTION,
  numberOf,
  SCREENS,
  type Screen,
} from '../screens/catalogue.ts';
import { escapeHtml, frameHtml, type FrameInput } from '../screens/frame.ts';
import { anchorOf, APP_REPOSITORY, galleryMarkdown } from '../screens/markdown.ts';

const ROOT = join(__dirname, '..', '..');
/** The list as this repository shows it. */
const list = galleryMarkdown(SCREENS, { imageBase: GALLERY_DIR });

const frame = (overrides: Partial<FrameInput> = {}): string =>
  frameHtml({
    screenshot: 'data:image/png;base64,AAAA',
    number: '06',
    group: 'Discover',
    title: 'Home',
    description: 'A greeting and the weather.',
    statusBar: 'dark',
    fonts: { heading: 'data:font/ttf;base64,', body: 'data:font/ttf;base64,', bodyStrong: '' },
    ...overrides,
  });

describe('catalogue', () => {
  it('has unique IDs that make file names', () => {
    const ids = SCREENS.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });

  it('keeps every description within two lines under the phone', () => {
    for (const { id, description } of SCREENS) {
      expect([id, description.length <= MAX_DESCRIPTION]).toEqual([id, true]);
    }
  });

  it('keeps the screens of a group together', () => {
    const order = SCREENS.map(({ group }) => group).filter(
      (group, index, all) => group !== all[index - 1],
    );
    expect(new Set(order).size).toBe(order.length);
  });

  it('numbers the files in gallery order', () => {
    const [first, sixth] = [SCREENS[0], SCREENS[5]] as [Screen, Screen];
    expect(numberOf(first)).toBe('01');
    expect(fileOf(sixth)).toBe(`06-${sixth.id}.png`);
  });

  it('groups in the order of their first screen', () => {
    expect(groupsOf(SCREENS).map(([group]) => group)[0]).toBe(SCREENS[0]?.group);
  });
});

describe('frameHtml', () => {
  it('escapes the texts', () => {
    const html = frame({ title: '<script>x</script>', description: 'A & "B"' });
    expect(html).not.toContain('<script>x</script>');
    expect(html).toContain('&lt;script&gt;x&lt;/script&gt;');
    expect(html).toContain('A &amp; &quot;B&quot;');
  });

  it('shows the screenshot, number and group', () => {
    const html = frame();
    expect(html).toContain('<img src="data:image/png;base64,AAAA"');
    expect(html).toContain('06 · Discover');
  });

  it('writes the status bar in the tone of the screen', () => {
    expect(frame({ statusBar: 'dark' })).toContain('class="status" style="color:#000000"');
    expect(frame({ statusBar: 'light' })).toContain('class="status" style="color:#FFFFFF"');
  });

  it('escapes every character that could end a text or an attribute', () => {
    expect(escapeHtml(`<a href='x'>&"`)).toBe('&lt;a href=&#39;x&#39;&gt;&amp;&quot;');
  });
});

describe('galleryMarkdown', () => {
  it('lists every screen once in the index and shows it once', () => {
    for (const screen of SCREENS) {
      const path = `${GALLERY_DIR}/${fileOf(screen)}`;
      expect(list.split(`](${path})`)).toHaveLength(2);
      expect(list.split(`src="${path}"`)).toHaveLength(2);
    }
  });

  it('links each group of the index to its heading', () => {
    for (const [group] of groupsOf(SCREENS)) {
      expect(list).toContain(`](#${anchorOf(group)})`);
      expect(list).toContain(`\n## ${group}\n`);
    }
  });

  it('points another repository to the pictures of this one', () => {
    const base = `${APP_REPOSITORY}/raw/main/${GALLERY_DIR}`;
    const remote = galleryMarkdown(SCREENS, { imageBase: base });
    expect(remote).toContain(`src="${base}/${fileOf(SCREENS[0] as Screen)}"`);
    expect(remote).toContain(`[serisara-mobile](${APP_REPOSITORY})`);
    expect(remote).not.toContain('docs/DESIGN_SYSTEM.md');
  });

  it('keeps a bar in a text inside its table cell', () => {
    const screen: Screen = {
      id: 'x',
      group: 'Start',
      title: 'A | B',
      description: 'C',
      statusBar: 'dark',
    };
    expect(galleryMarkdown([screen], { imageBase: 'pictures' })).toContain('[A \\| B]');
  });
});

describe('the gallery in the repository', () => {
  it('has a list that matches the catalogue', () => {
    expect(readFileSync(join(ROOT, 'SCREENS.md'), 'utf8')).toBe(list);
  });

  it('has a picture for every screen and no other', () => {
    const folder = join(ROOT, GALLERY_DIR);
    expect(existsSync(folder)).toBe(true);
    const pictures = readdirSync(folder).filter((name) => name.endsWith('.png'));
    expect(pictures.sort()).toEqual(SCREENS.map(fileOf).sort());
  });
});
