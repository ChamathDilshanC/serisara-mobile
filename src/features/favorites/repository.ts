/**
 * @file repository.ts
 * @description Where favourites are kept. In memory for now: they are gone when the app closes,
 *   until accounts exist.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/favorites/repository
 */
const saved = new Set<string>();

export async function listFavorites(): Promise<string[]> {
  return [...saved];
}

export async function setFavorite(placeId: string, isSaved: boolean): Promise<void> {
  if (isSaved) saved.add(placeId);
  else saved.delete(placeId);
}
