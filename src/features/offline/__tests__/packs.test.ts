/**
 * @file packs.test.ts
 * @description Guide packs are complete or not there at all.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/offline/__tests__/packs
 */
import { File } from 'expo-file-system';

import { api, type Schemas } from '@/lib/api';
import { findStoredNearby, findStoredPlace } from '@/lib/offline';
import { resetDevice, signInForTest } from '@/testing';

import { files } from '../../../../__mocks__/expo-file-system';
import { downloadPack, listPacks, removePack } from '../packs';

const REGION = 'region-1';
const download = jest.mocked(File.downloadFileAsync);

function bundle(version: number, photos = 3) {
  const place = (id: string, lat: number): Schemas['OfflinePlace'] => ({
    id,
    name: `Place ${id}`,
    description: null,
    category: 'hike',
    lat,
    lng: 81,
    district: 'Badulla',
    google_place_id: null,
    is_hidden_gem: id === 'p2',
    visit_minutes: null,
    rating: 4,
    reviews_count: 1,
    photos: Array.from({ length: photos }, (_, index) => ({
      url: `https://photos.test/${id}/${index}?token=short`,
      credit: null,
      license_name: null,
      license_url: null,
      source_url: null,
    })),
    tips: [{ body: 'Go early', lang: 'en', upvotes: 1 }],
  });
  const data: Schemas['OfflineBundle'] = {
    region: {
      id: REGION,
      name: 'Ella',
      bbox: [80, 6, 82, 7],
      places_count: 2,
      version,
      updated_at: '2026-12-17T00:00:00Z',
    },
    places: [place('p1', 6.8), place('p2', 6.9)],
    urls_expire_at: '2026-12-17T01:00:00Z',
  };
  jest
    .spyOn(api, 'GET')
    .mockResolvedValue({ data, response: new Response(null, { status: 200 }) } as never);
}

beforeEach(async () => {
  files.clear();
  await resetDevice();
  await signInForTest();
});
afterEach(() => jest.restoreAllMocks());

test('a pack brings its places and photos', async () => {
  bundle(1);
  const progress = jest.fn();
  await downloadPack(REGION, progress);
  expect(progress).toHaveBeenLastCalledWith(1);
  expect(await listPacks()).toEqual([{ id: REGION, name: 'Ella', version: 1, places_count: 2 }]);
  expect(files.size).toBe(6);

  const place = await findStoredPlace('p1');
  expect(place?.tips[0]?.body).toBe('Go early');
  // The signed address has expired by the time it is needed.
  expect(place?.photos[0]?.url).toBe(`file:///documents/packs/${REGION}/1/p1-0.jpg`);
});

test('stored places can be searched by position', async () => {
  expect(
    await findStoredNearby({ lat: 6.8, lng: 81 }, { radiusM: 1000, sort: 'distance' }),
  ).toBeNull();
  bundle(1, 0);
  await downloadPack(REGION, jest.fn());
  const names = async (radiusM: number, isGemsOnly = false) =>
    (await findStoredNearby({ lat: 6.8, lng: 81 }, { radiusM, sort: 'distance', isGemsOnly }))?.map(
      ({ name }) => name,
    );
  expect(await names(1000)).toEqual(['Place p1']);
  expect(await names(Infinity)).toEqual(['Place p1', 'Place p2']);
  expect(await names(Infinity, true)).toEqual(['Place p2']);
});

test('a failed download leaves nothing behind', async () => {
  bundle(1);
  download.mockRejectedValueOnce(new Error('disk full'));
  await expect(downloadPack(REGION, jest.fn())).rejects.toThrow('disk full');
  expect(files.size).toBe(0);
  expect(await listPacks()).toEqual([]);
});

test('an update replaces the old version, and a failed one keeps it', async () => {
  bundle(1);
  await downloadPack(REGION, jest.fn());
  bundle(2);
  download.mockRejectedValueOnce(new Error('offline'));
  await expect(downloadPack(REGION, jest.fn())).rejects.toThrow('offline');
  expect((await findStoredPlace('p1'))?.photos[0]?.url).toContain('/1/p1-0.jpg');
  expect([...files].every((path) => path.includes(`${REGION}/1/`))).toBe(true);

  await downloadPack(REGION, jest.fn());
  expect((await listPacks())[0]?.version).toBe(2);
  expect([...files].every((path) => path.includes(`${REGION}/2/`))).toBe(true);
});

test('removing a pack removes its photos', async () => {
  bundle(1);
  await downloadPack(REGION, jest.fn());
  await removePack(REGION);
  expect(files.size).toBe(0);
  expect(await findStoredPlace('p1')).toBeNull();
  expect(await listPacks()).toEqual([]);
});
