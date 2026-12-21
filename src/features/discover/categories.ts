/**
 * @file categories.ts
 * @description Icon and name of each category of our places.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module features/discover/categories
 */
import type { TFunction } from 'i18next';

import {
  type Icon,
  AttractionIcon,
  BeachIcon,
  FoodIcon,
  HeritageIcon,
  HikeIcon,
  NatureIcon,
  PinIcon,
  TempleIcon,
  ViewpointIcon,
  WaterfallIcon,
} from '@/components/ui';

const ICONS = {
  beach: BeachIcon,
  waterfall: WaterfallIcon,
  temple: TempleIcon,
  hike: HikeIcon,
  food: FoodIcon,
  viewpoint: ViewpointIcon,
  attraction: AttractionIcon,
  nature: NatureIcon,
  heritage: HeritageIcon,
} as const;

export type Category = keyof typeof ICONS;
export const CATEGORIES = Object.keys(ICONS) as Category[];

const isKnown = (slug: string): slug is Category => slug in ICONS;

/** A category that was added after this version of the app gets a pin and its plain name. */
export function categoryIcon(slug: string): Icon {
  return isKnown(slug) ? ICONS[slug] : PinIcon;
}

export function categoryName(slug: string, t: TFunction): string {
  return isKnown(slug) ? t(`categories.${slug}`) : slug;
}
