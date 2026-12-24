/**
 * @file capture.ts
 * @description Walks through the browser build of the app like a traveller and takes a screenshot
 *   of every screen of the catalogue. Mock mode, a clock that always starts at the same moment and
 *   a fixed position keep the pictures nearly the same from run to run; the photos come from
 *   Wikimedia Commons.
 * @author ChamathDilshanC
 * @created 2026-12-24
 * @lastModified 2026-12-24
 * @module scripts/screens/capture
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Browser, BrowserContext, Page, Request } from 'playwright';

import { PHONE } from './frame.ts';

/** Saturday morning in Sri Lanka, so that start times and forecasts lie ahead. */
const NOW = new Date('2026-12-26T08:30:00+05:30');
/** The centre of Kandy, the town the mock data is built around. */
const POSITION = { latitude: 7.2906, longitude: 80.6337 };
const EMAIL = 'traveller@example.com';
const NAME = 'Nimali';
/** The fixed code of mock mode, from src/lib/auth/mock.ts. */
const MOCK_CODE = '123456';
/** Places of the mock data, by their number in src/lib/api/mock/places.ts. */
const PLACE = {
  diyaluma: '00000000-0000-4000-8000-000000000001',
  temple: '00000000-0000-4000-8000-000000000004',
  hanthana: '00000000-0000-4000-8000-000000000012',
} as const;
/** How long the page must be without requests before a screenshot. */
const QUIET_MS = 500;
const SETTLE_TIMEOUT_MS = 20_000;
/** Lets sheets, fades and photos finish their entrance. */
const ANIMATION_MS = 700;

type Language = 'en' | 'si' | 'ta';

/** One phone: a page with its open requests and the folder for its screenshots. */
interface Phone {
  page: Page;
  context: BrowserContext;
  pending: Set<Request>;
  url: string;
  outputDir: string;
}

/**
 * Opens a browser context that looks like the phone of the frame, with storage prepared before the
 * app starts.
 */
async function openPhone(
  browser: Browser,
  url: string,
  outputDir: string,
  storage: Record<string, string>,
): Promise<Phone> {
  const context = await browser.newContext({
    viewport: { width: PHONE.screen.width, height: PHONE.screen.height },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    locale: 'en-GB',
    timezoneId: 'Asia/Colombo',
    // Stops the moving row of places and the intro scenes on a still picture.
    reducedMotion: 'reduce',
    geolocation: POSITION,
    permissions: ['geolocation'],
  });
  await context.addInitScript((values) => {
    // Only on the first load: later loads keep what the app itself stored.
    if (window.sessionStorage.getItem('prepared')) return;
    window.sessionStorage.setItem('prepared', 'yes');
    for (const [key, value] of Object.entries(values)) window.localStorage.setItem(key, value);
  }, storage);
  const page = await context.newPage();
  // Starts at NOW and keeps running: animations of React Native measure their progress with the
  // clock, so a clock that stands still would freeze them on their first frame.
  await page.clock.setSystemTime(NOW);
  const pending = new Set<Request>();
  page.on('request', (request) => void pending.add(request));
  page.on('requestfinished', (request) => void pending.delete(request));
  page.on('requestfailed', (request) => void pending.delete(request));
  return { page, context, pending, url, outputDir };
}

/** Storage of a signed-in traveller who has seen the intro. */
function memberStorage(language: Language): Record<string, string> {
  return {
    'intro-seen': 'yes',
    'mock-user': EMAIL,
    'mock-profile-name': NAME,
    language,
  };
}

/** Waits until requests, fonts, photos and entrance animations are done. */
async function settle({ page, pending }: Phone): Promise<void> {
  const deadline = Date.now() + SETTLE_TIMEOUT_MS;
  let quietSince = Date.now();
  while (Date.now() < deadline) {
    if (pending.size > 0) quietSince = Date.now();
    else if (Date.now() - quietSince >= QUIET_MS) break;
    await page.waitForTimeout(100);
  }
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((image) =>
        image.complete
          ? null
          : new Promise((resolve) => {
              image.addEventListener('load', resolve, { once: true });
              image.addEventListener('error', resolve, { once: true });
            }),
      ),
    );
  });
  await page.waitForTimeout(ANIMATION_MS);
}

async function shoot(phone: Phone, id: string): Promise<void> {
  await settle(phone);
  writeFileSync(join(phone.outputDir, `${id}.png`), await phone.page.screenshot());
  process.stdout.write(`  ${id}\n`);
}

async function open(phone: Phone, path: string): Promise<void> {
  await phone.page.goto(phone.url + path);
  await settle(phone);
}

async function tap(
  phone: Phone,
  name: string | RegExp,
  role: 'button' | 'switch' | 'tab' = 'button',
) {
  // A text is the whole name; patterns can match a part.
  await phone.page
    .getByRole(role, { name, exact: typeof name === 'string' })
    .first()
    .click();
  // A pointer left over a filled button of the next screen would show its hover state, which
  // in a browser hides the button's colour. A finger leaves nothing behind.
  await phone.page.mouse.move(1, 1);
  await settle(phone);
}

/** Intro and sign-in, as on the very first start. */
async function firstStart(phone: Phone): Promise<void> {
  const { page } = phone;
  await open(phone, '/');
  await shoot(phone, 'intro-discover');
  await tap(phone, 'Next');
  await shoot(phone, 'intro-plan');
  await tap(phone, 'Next');
  await shoot(phone, 'intro-ready');
  await tap(phone, 'Get started');
  await page.getByLabel('Email address').click();
  await page.keyboard.type(EMAIL);
  await shoot(phone, 'sign-in');
  await tap(phone, 'Send code');
  await shoot(phone, 'code');
}

/** Screens that open on their own address and need no trip in progress. */
async function singleScreens(phone: Phone): Promise<void> {
  const { page } = phone;
  await open(phone, '/');
  await shoot(phone, 'home');

  await open(phone, '/search');
  // Finds one of our own places and a town of the map provider.
  await page.getByRole('textbox').first().fill('Ella');
  await shoot(phone, 'search');
  await tap(phone, /^Ella,? Uva Province/);
  await shoot(phone, 'found-place');

  await open(phone, '/search?filters=open');
  await shoot(phone, 'filters');

  // Saved now, so that the Saved tab has something to show.
  await open(phone, `/places/${PLACE.hanthana}`);
  await tap(phone, 'Save Hanthana Range', 'switch');
  await open(phone, `/places/${PLACE.diyaluma}`);
  await tap(phone, 'Save Diyaluma Falls', 'switch');
  await open(phone, `/places/${PLACE.temple}`);
  await tap(phone, 'Save Temple of the Tooth', 'switch');
  await shoot(phone, 'place-details');
  await tap(phone, /^Temple of the Tooth, /);
  await shoot(phone, 'weather');

  await open(phone, '/area');
  await page.getByRole('textbox').first().fill('Galle');
  await shoot(phone, 'area');

  await open(phone, '/saved');
  await shoot(phone, 'saved');
  await open(phone, '/offline');
  await shoot(phone, 'offline-guides');
  await open(phone, '/profile');
  await shoot(phone, 'profile');

  await open(phone, '/delete-account');
  await shoot(phone, 'delete-account');
  await tap(phone, 'Send code');
  await page.getByRole('textbox').first().pressSequentially(MOCK_CODE);
  await tap(phone, 'Delete my account');
  await shoot(phone, 'delete-account-confirm');
}

/** Planning a trip from Explore to its route. The trip being planned lives in memory only. */
async function planningATrip(phone: Phone): Promise<void> {
  const { page } = phone;
  await open(phone, '/explore');
  await shoot(phone, 'explore');
  for (const [index, name] of [
    'Temple of the Tooth',
    'Hanthana Range',
    "Arthur's Seat",
  ].entries()) {
    await tap(phone, `Add ${name} to a trip`);
    // The second place, when the sheet also offers the trip in progress.
    if (index === 1) await shoot(phone, 'add-to-trip');
    await tap(phone, /The trip you are planning|New trip/);
    await tap(phone, 'Keep exploring');
  }

  await tap(phone, 'Trips', 'tab');
  await tap(phone, /Continue planning/);
  await shoot(phone, 'trip');

  await tap(phone, /^Start time/);
  await shoot(phone, 'start-time');
  await tap(phone, 'Close');

  await tap(phone, /^2\. Hanthana Range/);
  await shoot(phone, 'stop');
  await tap(phone, 'Close');

  await tap(phone, 'Show route');
  await shoot(phone, 'route');
  await tap(phone, 'Back');

  await tap(phone, 'Save trip');
  await page.getByLabel('Name of the trip').fill('Kandy in a day');
  await tap(phone, 'Save');
  // A new trip in progress next to the saved one, so that the tab shows both.
  await tap(phone, 'Explore', 'tab');
  await tap(phone, 'Add Temple of the Tooth to a trip');
  await tap(phone, 'New trip');
  await tap(phone, 'Keep exploring');
  await tap(phone, 'Trips', 'tab');
  await shoot(phone, 'trips');

  await tap(phone, /Kandy in a day/);
  await shoot(phone, 'saved-trip');
  await tap(phone, 'Back');

  await phone.context.setOffline(true);
  // In Chromium the app hears of the network from navigator.connection, whose change event the
  // emulated network does not fire. A phone's system fires it.
  await page.evaluate(() =>
    (navigator as Navigator & { connection?: EventTarget }).connection?.dispatchEvent(
      new Event('change'),
    ),
  );
  await shoot(phone, 'no-connection');
}

/**
 * Takes the screenshot of every screen into `outputDir`, named by the screen's ID.
 *
 * @param browser - A running Chromium.
 * @param url - Address of the served web build.
 */
export async function captureScreens(browser: Browser, url: string, outputDir: string) {
  const runs: [string, Record<string, string>, (phone: Phone) => Promise<void>][] = [
    ['First start', {}, firstStart],
    ['Screens', memberStorage('en'), singleScreens],
    ['Planning a trip', memberStorage('en'), planningATrip],
    ['Sinhala', memberStorage('si'), (phone) => homeIn(phone, 'home-sinhala')],
    ['Tamil', memberStorage('ta'), (phone) => homeIn(phone, 'home-tamil')],
  ];
  for (const [title, storage, run] of runs) {
    process.stdout.write(`${title}\n`);
    const phone = await openPhone(browser, url, outputDir, storage);
    try {
      await run(phone);
    } finally {
      await phone.context.close();
    }
  }
}

async function homeIn(phone: Phone, id: string): Promise<void> {
  await open(phone, '/');
  await shoot(phone, id);
}
