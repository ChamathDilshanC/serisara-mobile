/**
 * @file photos.ts
 * @description Keeps the photos of guide packs as files. Browsers use photos.web.ts.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/offline/photos
 */
import { Directory, File, Paths } from 'expo-file-system';

const SCHEME = 'pack:';
const rootOf = (...path: string[]) => new Directory(Paths.document, 'packs', ...path);

/** @returns A reference for the database. Turn it into an address with photoUri. */
export async function savePhoto(folder: string, name: string, url: string): Promise<string> {
  const directory = rootOf(...folder.split('/'));
  directory.create({ intermediates: true, idempotent: true });
  await File.downloadFileAsync(url, new File(directory, name), { idempotent: true });
  return `${SCHEME}${folder}/${name}`;
}

/** Other addresses are returned as they are. */
export function photoUri(reference: string): string {
  if (!reference.startsWith(SCHEME)) return reference;
  return new File(rootOf(), ...reference.slice(SCHEME.length).split('/')).uri;
}

export function removeAllPhotos() {
  const directory = rootOf();
  if (directory.exists) directory.delete();
}

/** Deletes a folder, or everything in it apart from one subfolder. */
export function removePhotos(folder: string, except?: string) {
  const directory = rootOf(folder);
  if (!directory.exists) return;
  if (except === undefined) {
    directory.delete();
    return;
  }
  for (const item of directory.list()) if (item.name !== except) item.delete();
}
