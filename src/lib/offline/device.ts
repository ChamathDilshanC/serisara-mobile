/**
 * @file device.ts
 * @description Removes the app's own database content and photo files from the device.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/offline/device
 */
import { TABLES, transaction } from './database';
import { removeAllPhotos } from './photos';

/** Forgets trips, saved places, waiting changes and offline guides of everybody on this device. */
export async function eraseOfflineData() {
  await transaction(async (database) => {
    for (const table of TABLES) await database.runAsync(`delete from ${table}`);
  });
  removeAllPhotos();
}
