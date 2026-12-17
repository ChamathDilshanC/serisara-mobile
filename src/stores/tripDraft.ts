/**
 * @file tripDraft.ts
 * @description The trip that is being planned. In memory only, because it can hold names and
 *   positions from Google, which must not be stored.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module stores/tripDraft
 */
import { create } from 'zustand';

import type { Position } from '@/lib/geo';

/** Includes the start and the destination. */
export const MAX_STOPS = 10;

export interface DraftStop {
  /** Identifies the stop in the list. The same place can be visited twice. */
  key: string;
  /** Shown to the user. Never send a name from Google as the label of a stop. */
  name: string;
  position: Position;
  /** Our own place. */
  placeId: string | null;
  googlePlaceId: string | null;
  dwellMinutes: number;
}

export type NewStop = Omit<DraftStop, 'key' | 'dwellMinutes'> & { dwellMinutes?: number };

interface TripDraft {
  stops: DraftStop[];
  /** Adds a stop at the end. Does nothing if the trip is full. */
  addStop: (stop: NewStop) => void;
}

let counter = 0;

export const useTripDraft = create<TripDraft>()((set) => ({
  stops: [],
  addStop: (stop) =>
    set(({ stops }) => {
      if (stops.length >= MAX_STOPS) return {};
      counter += 1;
      return { stops: [...stops, { dwellMinutes: 0, ...stop, key: `stop-${counter}` }] };
    }),
}));
