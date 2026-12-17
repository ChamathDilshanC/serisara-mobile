/**
 * @file filters.ts
 * @description Filters of the search screen. They last until the app closes.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module stores/filters
 */
import { create } from 'zustand';

/** In kilometres. The last one is the largest radius the API allows. */
export const DISTANCES = [5, 10, 25, 50] as const;
export type Distance = (typeof DISTANCES)[number];

const DEFAULTS = { category: null, distance: 50 } as const;

interface Filters {
  /** Null for all categories. */
  category: string | null;
  distance: Distance;
  change: (values: Partial<Pick<Filters, 'category' | 'distance'>>) => void;
  reset: () => void;
}

export const useFilters = create<Filters>()((set) => ({
  ...DEFAULTS,
  change: (values) => set(values),
  reset: () => set(DEFAULTS),
}));

export const hasActiveFilters = ({ category, distance }: Filters) =>
  category !== DEFAULTS.category || distance !== DEFAULTS.distance;
