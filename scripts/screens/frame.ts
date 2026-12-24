/**
 * @file frame.ts
 * @description The page that shows one screen in a tilted phone, with its name and a short
 *   description below. Pure: it turns a screenshot and texts into HTML that the browser renders.
 * @author ChamathDilshanC
 * @created 2026-12-24
 * @lastModified 2026-12-24
 * @module scripts/screens/frame
 */
import tokens from '../../src/theme/tokens.js';

/**
 * Layout size of the picture in CSS pixels. Rendered at `scale`, it is 1024 × 1536 pixels: sharp
 * enough to read the screen when opened, small enough for the repository.
 */
export const PAGE = { width: 800, height: 1200, scale: 1.28 } as const;

/**
 * The phone in logical points. The screen matches the viewport of the screenshots: an iPhone
 * with a 6.7-inch display, whose status bar is 59 points high and home indicator area 34.
 */
export const PHONE = {
  screen: { width: 430, height: 932, radius: 55 },
  insets: { top: 59, bottom: 34 },
  /** Titanium ring, then black glass around the screen. */
  ring: 4,
  bezel: 12,
  /** Depth of the body, drawn as stacked outlines. */
  depth: 38,
} as const;

export type StatusBarTone = 'dark' | 'light';

export interface FrameInput {
  /** The screenshot as a data URL. */
  screenshot: string;
  /** Position in the gallery, such as "05". */
  number: string;
  group: string;
  title: string;
  description: string;
  /** Dark text on light screens, light text on photos and dark screens. */
  statusBar: StatusBarTone;
  fonts: FrameFonts;
}

/** Data URLs of the brand fonts, so that the page needs no file or network access. */
export interface FrameFonts {
  heading: string;
  body: string;
  bodyStrong: string;
}

const { colors } = tokens as { colors: Record<string, string> };

/** Escapes text for HTML content and attribute values. */
export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Side buttons as [side, top, height] in points, after the 6.7-inch iPhone. */
const BUTTONS: readonly (readonly ['left' | 'right', number, number])[] = [
  ['left', 190, 34],
  ['left', 260, 64],
  ['left', 340, 64],
  ['right', 290, 100],
];

/**
 * The body as stacked rounded outlines, from the back to just behind the screen. The middle
 * layers carry the side buttons, and their shade follows the rounded titanium edge.
 */
function bodyLayers(): string {
  const width = PHONE.screen.width + 2 * (PHONE.ring + PHONE.bezel);
  const layers: string[] = [];
  for (let index = PHONE.depth; index >= 1; index -= 1) {
    // 0 at the front and back, 1 in the middle: the edge is brightest where it faces the light.
    const middle = 1 - Math.abs(index / PHONE.depth - 0.5) * 2;
    const light = Math.round(150 + 70 * middle);
    const buttons =
      middle > 0.35
        ? BUTTONS.map(
            ([side, top, height]) =>
              `<i class="button" style="${side}:-3px;top:${top}px;height:${height}px"></i>`,
          ).join('')
        : '';
    layers.push(
      `<div class="layer" style="transform:translateZ(${-index}px);` +
        `--light:rgb(${light},${light + 4},${light + 12})">${buttons}</div>`,
    );
  }
  return `<div class="layers" style="width:${width}px">${layers.join('')}</div>`;
}

function statusBar(tone: StatusBarTone): string {
  const ink = tone === 'dark' ? '#000000' : '#FFFFFF';
  return `
  <div class="status" style="color:${ink}">
    <span class="time">9:41</span>
    <span class="icons">
      <svg width="19" height="12" viewBox="0 0 19 12" aria-hidden="true">
        <rect x="0" y="8" width="3.2" height="4" rx="1" fill="${ink}"/>
        <rect x="5" y="5.5" width="3.2" height="6.5" rx="1" fill="${ink}"/>
        <rect x="10" y="3" width="3.2" height="9" rx="1" fill="${ink}"/>
        <rect x="15" y="0" width="3.2" height="12" rx="1" fill="${ink}"/>
      </svg>
      <svg width="17" height="12" viewBox="0 0 17 12" aria-hidden="true">
        <path d="M8.5 2.3c2.4 0 4.6.9 6.3 2.5l1.2-1.2A10.6 10.6 0 0 0 8.5.6 10.6 10.6 0 0 0 1 3.6l1.2 1.2a8.9 8.9 0 0 1 6.3-2.5Z" fill="${ink}"/>
        <path d="M8.5 5.6c1.5 0 2.9.6 4 1.6l1.2-1.2a7.3 7.3 0 0 0-10.4 0l1.2 1.2c1.1-1 2.5-1.6 4-1.6Z" fill="${ink}"/>
        <path d="M8.5 8.9c.7 0 1.3.3 1.8.7L8.5 11.4 6.7 9.6c.5-.4 1.1-.7 1.8-.7Z" fill="${ink}"/>
      </svg>
      <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden="true">
        <rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="${ink}" stroke-opacity=".4"/>
        <rect x="2" y="2" width="20" height="9" rx="2.4" fill="${ink}"/>
        <path d="M25 4.4v4.2a2.3 2.3 0 0 0 0-4.2Z" fill="${ink}" fill-opacity=".45"/>
      </svg>
    </span>
  </div>`;
}

/**
 * Builds the page of one screen.
 *
 * @param input - Screenshot, texts and status bar tone. Texts are escaped here.
 * @returns A complete HTML document of {@link PAGE} size.
 */
export function frameHtml(input: FrameInput): string {
  const { screen, insets, ring, bezel } = PHONE;
  const outer = {
    width: screen.width + 2 * (ring + bezel),
    height: screen.height + 2 * (ring + bezel),
  };
  const radius = screen.radius + ring + bezel;
  const indicator = input.statusBar === 'dark' ? 'rgba(0,0,0,.88)' : 'rgba(255,255,255,.92)';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  @font-face { font-family: Heading; font-weight: 700; src: url(${input.fonts.heading}); }
  @font-face { font-family: Body; font-weight: 400; src: url(${input.fonts.body}); }
  @font-face { font-family: Body; font-weight: 600; src: url(${input.fonts.bodyStrong}); }
  * { box-sizing: border-box; }
  html, body { margin: 0; }
  body {
    width: ${PAGE.width}px; height: ${PAGE.height}px; overflow: hidden; position: relative;
    font-family: Body, sans-serif; color: ${colors['on-surface']};
    background:
      radial-gradient(circle at 16% 66%, ${colors['brand-blossom']}cc 0, transparent 38%),
      radial-gradient(circle at 88% 16%, ${colors['brand-sky']}38 0, transparent 42%),
      radial-gradient(circle at 70% 78%, ${colors['brand-sky']}26 0, transparent 36%),
      linear-gradient(180deg, ${colors['surface-container-low']} 0%, #FFFFFF 55%, ${colors['surface-container-low']} 100%);
  }
  .stage {
    position: absolute; left: 0; right: 0; top: 0; height: 900px;
    display: flex; align-items: center; justify-content: center;
    perspective: 2600px;
    filter: drop-shadow(-34px 46px 38px rgba(27, 78, 245, .26)) drop-shadow(0 18px 18px rgba(23, 27, 38, .16));
  }
  .phone {
    position: relative; width: ${outer.width}px; height: ${outer.height}px; flex: none;
    transform-style: preserve-3d;
    transform: rotateX(13deg) rotateY(17deg) rotateZ(-7deg) scale(.78);
  }
  .layers, .layer { position: absolute; inset: 0; transform-style: preserve-3d; }
  .layer {
    border-radius: ${radius}px;
    background: linear-gradient(160deg, var(--light) 0%, #8C93A3 55%, #5F6676 100%);
  }
  .button {
    position: absolute; width: 4px; border-radius: 2px;
    background: linear-gradient(90deg, #6E7585, var(--light));
  }
  .front {
    position: absolute; inset: 0; border-radius: ${radius}px; padding: ${ring}px;
    background: linear-gradient(150deg, #F5F7FB 0%, #B4BAC7 26%, #8A919F 52%, #D7DBE3 78%, #9AA1AF 100%);
  }
  .bezel { width: 100%; height: 100%; border-radius: ${radius - ring}px; padding: ${bezel}px; background: #08090C; }
  .screen {
    position: relative; width: ${screen.width}px; height: ${screen.height}px; overflow: hidden;
    border-radius: ${screen.radius}px; background: #FFFFFF;
  }
  .screen > img { display: block; width: 100%; height: 100%; }
  .island {
    position: absolute; top: 11px; left: 50%; width: 125px; height: 37px; margin-left: -62.5px;
    border-radius: 19px; background: #000000;
  }
  .status {
    position: absolute; left: 0; right: 0; top: 0; height: ${insets.top}px;
    display: flex; align-items: center; justify-content: space-between; padding: 4px 34px 0 52px;
  }
  .time { font-weight: 600; font-size: 17px; letter-spacing: -.01em; }
  .icons { display: flex; align-items: center; gap: 6px; }
  .indicator {
    position: absolute; bottom: 8px; left: 50%; width: 146px; height: 5px; margin-left: -73px;
    border-radius: 3px; background: ${indicator};
  }
  .glare {
    position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(118deg, rgba(255,255,255,.20) 0%, rgba(255,255,255,.05) 28%, rgba(255,255,255,0) 42%);
  }
  .caption { position: absolute; left: 60px; right: 60px; top: 940px; text-align: center; }
  .group {
    font-weight: 600; font-size: 15px; letter-spacing: .16em; text-transform: uppercase;
    color: ${colors.primary};
  }
  .title {
    margin: 12px 0 0; font-family: Heading, sans-serif; font-weight: 700; font-size: 46px;
    line-height: 1.15; letter-spacing: -.015em;
  }
  .text {
    margin: 16px auto 0; max-width: 620px; font-size: 21px; line-height: 1.5;
    color: ${colors['on-surface-variant']};
  }
</style>
</head>
<body>
  <div class="stage">
    <div class="phone">
      ${bodyLayers()}
      <div class="front">
        <div class="bezel">
          <div class="screen">
            <img src="${input.screenshot}" alt="">
            ${statusBar(input.statusBar)}
            <div class="island"></div>
            <div class="indicator"></div>
            <div class="glare"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="caption">
    <div class="group">${escapeHtml(input.number)} · ${escapeHtml(input.group)}</div>
    <h1 class="title">${escapeHtml(input.title)}</h1>
    <p class="text">${escapeHtml(input.description)}</p>
  </div>
</body>
</html>`;
}
