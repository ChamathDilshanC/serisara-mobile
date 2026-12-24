/**
 * @file webBuild.ts
 * @description The browser build of the app for the screenshots: exported in mock mode, given the
 *   safe areas of an iPhone, and served from this computer only.
 * @author ChamathDilshanC
 * @created 2026-12-24
 * @lastModified 2026-12-24
 * @module scripts/screens/webBuild
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize, relative } from 'node:path';

import { PHONE } from './frame.ts';

/**
 * Expo Router gives a browser no safe areas: on the web it hands every screen these zero insets.
 * The screenshots go into a phone with a status bar and a home indicator, so the build gets the
 * insets of that phone instead.
 */
const ZERO_INSETS =
  /ZERO_INSETS = Object\.freeze\(\{\s*top: 0,\s*right: 0,\s*bottom: 0,\s*left: 0\s*\}\)/;

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
};

/**
 * Exports the app for the browser in mock mode.
 *
 * The local `.env` is not read, so that no address or key of a real backend gets into the build;
 * mock mode answers every request from fixtures.
 *
 * @param appRoot - Root of this repository.
 * @param outputDir - An empty folder for the build.
 * @throws Error if the export fails.
 */
export function exportWeb(appRoot: string, outputDir: string): void {
  // The CLI of the installed Expo, started by Node itself: no shell, so paths may hold spaces.
  const cli = join(appRoot, 'node_modules', 'expo', 'bin', 'cli');
  const result = spawnSync(
    process.execPath,
    [cli, 'export', '--platform', 'web', '--no-minify', '--output-dir', outputDir],
    {
      cwd: appRoot,
      stdio: 'inherit',
      env: {
        ...process.env,
        CI: '1',
        EXPO_NO_DOTENV: '1',
        EXPO_PUBLIC_API_MODE: 'mock',
        EXPO_PUBLIC_SENTRY_DSN: '',
        EXPO_PUBLIC_POSTHOG_KEY: '',
      },
    },
  );
  if (result.status !== 0) throw new Error('The web export failed; see the output above.');
}

/**
 * Replaces the zero insets of Expo Router in the exported JavaScript with those of the phone.
 *
 * @throws Error unless exactly one file holds them, so that a new Expo Router is noticed.
 */
export function giveSafeAreas(outputDir: string): void {
  const folder = join(outputDir, '_expo', 'static', 'js', 'web');
  const insets = `ZERO_INSETS = Object.freeze({ top: ${PHONE.insets.top}, right: 0, bottom: ${PHONE.insets.bottom}, left: 0 })`;
  const patched = readdirSync(folder).filter((name) => {
    const file = join(folder, name);
    const text = readFileSync(file, 'utf8');
    if (!ZERO_INSETS.test(text)) return false;
    writeFileSync(file, text.replace(ZERO_INSETS, insets));
    return true;
  });
  if (patched.length !== 1) {
    throw new Error(
      `Expected the zero insets of Expo Router in one file, found them in ${patched.length}. ` +
        'Check expo-router/build/SafeAreaProvider.js and update ZERO_INSETS in this script.',
    );
  }
}

/** A running server of the build. */
export interface Served {
  url: string;
  close: () => Promise<void>;
}

/**
 * Serves a folder on 127.0.0.1 with a free port. Unknown paths get index.html, because the app
 * routes in the browser.
 */
export async function serveFolder(root: string): Promise<Served> {
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
    const candidate = normalize(join(root, path));
    // Nothing outside the build is served.
    const isInside = !relative(root, candidate).startsWith('..');
    const file =
      isInside && existsSync(candidate) && statSync(candidate).isFile()
        ? candidate
        : join(root, 'index.html');
    response.writeHead(200, {
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
    });
    response.end(readFileSync(file));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}
