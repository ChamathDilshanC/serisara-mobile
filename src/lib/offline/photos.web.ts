/**
 * @file photos.web.ts
 * @description Browsers have no files for an app, so packs keep the addresses of their photos
 *   there.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/offline/photos.web
 */
export const savePhoto = async (_folder: string, _name: string, url: string) => url;
export const photoUri = (reference: string) => reference;
export const removeAllPhotos = () => undefined;
export const removePhotos = (_folder: string, _except?: string) => undefined;
