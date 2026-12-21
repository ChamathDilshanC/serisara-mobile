/**
 * @file useOpenLink.test.ts
 * @description Every step from the first link that opens to the last one that does not.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module lib/__tests__/useOpenLink
 */
import { Linking } from 'react-native';

import { googleMapsLinks } from '@/lib/navigation';
import { openFirst } from '@/lib/useOpenLink';

const links = googleMapsLinks([{ position: { lat: 7.29, lng: 80.63 } }]);

/** iOS as if only links that begin with one of these could be opened. */
const allow = (...beginnings: string[]) =>
  jest
    .spyOn(Linking, 'openURL')
    .mockImplementation((url) =>
      beginnings.some((beginning) => url.startsWith(beginning))
        ? Promise.resolve()
        : Promise.reject(new Error(`Unable to open URL: ${url}`)),
    );
const tried = (openURL: jest.SpyInstance<Promise<void>, [string]>) =>
  openURL.mock.calls.map(([url]) => /^(\w+:\/\/[^/]+)/.exec(url)?.[1]);

afterEach(() => jest.restoreAllMocks());

const APP = 'comgooglemapsurl://www.google.com';
const WEB = 'https://www.google.com';
const APPLE = 'https://maps.apple.com';

test.each([
  ['the app of Google Maps is installed', ['comgooglemapsurl:', 'https:'], [APP], true],
  ['the app is missing', ['https:'], [APP, WEB], true],
  ['the app is missing and the web link fails', [APPLE], [APP, WEB, APPLE], true],
  ['nothing opens', [], [APP, WEB, APPLE], false],
])('%s', async (_, allowed, expected, isOpen) => {
  const openURL = allow(...allowed);
  await expect(openFirst(links)).resolves.toBe(isOpen);
  expect(tried(openURL)).toEqual(expected);
});

test('nobody is asked first, because an undeclared scheme would then never open', async () => {
  allow('https:');
  const canOpenURL = jest.spyOn(Linking, 'canOpenURL');
  await openFirst(links);
  expect(canOpenURL).not.toHaveBeenCalled();
});

test('a failure writes no coordinates to the log', async () => {
  allow();
  const logs = (['log', 'warn', 'error'] as const).map((level) =>
    jest.spyOn(console, level).mockImplementation(),
  );
  await openFirst(links);
  for (const log of logs) expect(log).not.toHaveBeenCalled();
});
