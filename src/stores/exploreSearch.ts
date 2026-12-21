/**
 * @file exploreSearch.ts
 * @description What the Explore tab searches for. Kept in memory, because it can hold where the user is.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module stores/exploreSearch
 */
import { create } from 'zustand';

import type { Schemas } from '@/lib/api';
import type { Position } from '@/lib/geo';

export type ExploreCategory = Schemas['ExploreCategory'];
export type ExploreRadius = Schemas['ExploreRadius'];

export interface Area {
  name: string;
  position: Position;
}

const DEFAULTS = { area: null, radius: 10, category: null } as const;

interface ExploreSearchState {
  /** Null for the surroundings of the user. */
  area: Area | null;
  /** In kilometres. */
  radius: ExploreRadius;
  /** Null for all kinds of places. */
  category: ExploreCategory | null;
  change: (values: Partial<Pick<ExploreSearchState, 'area' | 'radius' | 'category'>>) => void;
  reset: () => void;
}

export const useExploreSearch = create<ExploreSearchState>()((set) => ({
  ...DEFAULTS,
  change: (values) => set(values),
  reset: () => set(DEFAULTS),
}));
