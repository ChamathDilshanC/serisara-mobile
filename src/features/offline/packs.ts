/**
 * @file packs.ts
 * @description Guide packs: downloads them completely or not at all, lists and removes them.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/offline/packs
 */
import { track } from '@/lib/analytics';
import { api, type Schemas, unwrap } from '@/lib/api';
import { getDatabase, removePhotos, savePhoto, transaction } from '@/lib/offline';

export type Region = Pick<Schemas['OfflineRegion'], 'id' | 'name' | 'version' | 'places_count'>;

const PARALLEL_PHOTOS = 4;

export async function listPacks(): Promise<Region[]> {
  const database = await getDatabase();
  return database.getAllAsync<Region>(
    'select region_id as id, name, version, places_count from packs order by name',
  );
}

/**
 * Downloads a pack and replaces an older version of it.
 *
 * The photos come first. Until all of them are there, the older version stays in use.
 *
 * @param onProgress - Gets the finished share, 0 to 1.
 * @throws Error if anything fails. The new files are removed then.
 */
export async function downloadPack(regionId: string, onProgress: (share: number) => void) {
  const { region, places } = await unwrap(
    api.GET('/v1/offline/regions/{region_id}/bundle', {
      params: { path: { region_id: regionId } },
    }),
  );
  const version = String(region.version);
  const folder = `${regionId}/${version}`;
  const jobs = places.flatMap(({ id, photos }) =>
    photos.map(({ url }, index) => ({ url, name: `${id}-${index}.jpg` })),
  );
  const total = jobs.length;
  const references = new Map<string, string>();
  const work = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      references.set(job.url, await savePhoto(folder, job.name, job.url));
      onProgress(references.size / total);
    }
  };
  const results = await Promise.allSettled(Array.from({ length: PARALLEL_PHOTOS }, work));
  const failure = results.find((result) => result.status === 'rejected');
  if (failure) {
    const installed = (await listPacks()).find(({ id }) => id === regionId);
    if (installed?.version !== region.version) removePhotos(folder);
    throw failure.reason;
  }

  await transaction(async (database) => {
    await database.runAsync('delete from pack_places where region_id = ?', [regionId]);
    for (const place of places) {
      const photos = place.photos.map((photo) => ({
        ...photo,
        url: references.get(photo.url) ?? photo.url,
      }));
      await database.runAsync(
        'insert into pack_places (region_id, place_id, place) values (?, ?, ?)',
        [regionId, place.id, JSON.stringify({ ...place, photos })],
      );
    }
    await database.runAsync(
      `insert or replace into packs (region_id, name, version, places_count, saved_at)
       values (?, ?, ?, ?, ?)`,
      [regionId, region.name, region.version, places.length, new Date().toISOString()],
    );
  });
  removePhotos(regionId, version);
  track('guide_downloaded', { places: places.length });
}

export async function removePack(regionId: string) {
  await transaction(async (database) => {
    await database.runAsync('delete from pack_places where region_id = ?', [regionId]);
    await database.runAsync('delete from packs where region_id = ?', [regionId]);
  });
  removePhotos(regionId);
}
