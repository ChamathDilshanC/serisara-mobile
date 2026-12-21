/**
 * @file fonts.d.ts
 * @description Type of an imported font file: the number under which Metro bundles it.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module fonts
 */
declare module '*.otf' {
  const asset: number;
  export default asset;
}
