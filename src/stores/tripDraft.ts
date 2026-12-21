/**
 * @file tripDraft.ts
 * @description The trip that is being planned. In memory only until the user saves it.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module stores/tripDraft
 */
import { create } from 'zustand';

import type { Schemas } from '@/lib/api';
import type { Position } from '@/lib/geo';

export type TravelMode = Schemas['TravelMode'];

/** Includes the start and the destination. */
export const MAX_STOPS = 10;
/** Best order needs at least two stops between start and destination. */
export const MIN_STOPS_FOR_ORDER = 4;

export interface DraftStop {
  /** Identifies the stop in the list. The same place can be visited twice. */
  key: string;
  /** Name of the place, or our own word for the user's position. */
  name: string;
  /** The user's own name for the stop, if they typed one. */
  label: string | null;
  position: Position;
  /** Null unless it is one of our own places. */
  placeId: string | null;
  /** True for the user's position, taken just now. Never saved, because people move on. */
  isUserPosition?: boolean;
  dwellMinutes: number;
}

export type NewStop = Pick<DraftStop, 'name' | 'position' | 'placeId'> &
  Partial<Pick<DraftStop, 'label' | 'dwellMinutes' | 'isUserPosition'>>;

interface LoadedTrip {
  tripId: string;
  title: string;
  travelMode: TravelMode;
  departAt: string | null;
  stops: NewStop[];
}

interface TripDraft {
  /** The saved trip that is being changed, or null for a new one. */
  tripId: string | null;
  title: string;
  stops: DraftStop[];
  travelMode: TravelMode;
  /** When the trip starts, as an ISO time. Null for a trip that starts when its route is shown. */
  departAt: string | null;
  isBestOrder: boolean;
  /** Adds a stop, at the end by default. Does nothing if the trip is full. */
  addStop: (stop: NewStop, at?: 'start' | 'end') => void;
  changeStop: (key: string, values: Partial<Pick<DraftStop, 'label' | 'dwellMinutes'>>) => void;
  removeStop: (key: string) => void;
  moveStop: (from: number, to: number) => void;
  /** Sorts the stops in the order of the given keys. Ignored if they are not the same stops. */
  setOrder: (keys: string[]) => void;
  setTravelMode: (travelMode: TravelMode) => void;
  setDepartAt: (departAt: string | null) => void;
  setBestOrder: (isBestOrder: boolean) => void;
  /** Replaces the draft with a saved trip. */
  load: (trip: LoadedTrip) => void;
  /** Turns the draft into a new trip, because the saved one is gone. */
  unlink: () => void;
  clear: () => void;
}

const EMPTY = {
  tripId: null,
  title: '',
  travelMode: 'DRIVE',
  departAt: null,
  isBestOrder: false,
} as const;
let counter = 0;

const toDraftStop = (stop: NewStop): DraftStop => {
  counter += 1;
  return { label: null, dwellMinutes: 0, ...stop, key: `stop-${counter}` };
};

/** Gives saved stops the keys that lists need. */
export const toDraftStops = (stops: NewStop[]) => stops.map(toDraftStop);

export const useTripDraft = create<TripDraft>()((set) => ({
  ...EMPTY,
  stops: [],
  addStop: (stop, at = 'end') =>
    set(({ stops }) => {
      if (stops.length >= MAX_STOPS) return {};
      const added = toDraftStop(stop);
      return { stops: at === 'start' ? [added, ...stops] : [...stops, added] };
    }),
  changeStop: (key, values) =>
    set(({ stops }) => ({
      stops: stops.map((stop) => (stop.key === key ? { ...stop, ...values } : stop)),
    })),
  removeStop: (key) => set(({ stops }) => ({ stops: stops.filter((stop) => stop.key !== key) })),
  moveStop: (from, to) =>
    set(({ stops }) => {
      const moved = stops[from];
      if (!moved || to < 0 || to >= stops.length) return {};
      const others = stops.filter((_, index) => index !== from);
      return { stops: [...others.slice(0, to), moved, ...others.slice(to)] };
    }),
  setOrder: (keys) =>
    set(({ stops }) => {
      const sorted = keys.flatMap((key) => stops.find((stop) => stop.key === key) ?? []);
      return sorted.length === stops.length && keys.length === stops.length
        ? { stops: sorted }
        : {};
    }),
  setTravelMode: (travelMode) => set({ travelMode }),
  setDepartAt: (departAt) => set({ departAt }),
  setBestOrder: (isBestOrder) => set({ isBestOrder }),
  load: ({ stops, ...trip }) => set({ ...trip, stops: toDraftStops(stops), isBestOrder: false }),
  unlink: () => set({ tripId: null }),
  clear: () => set({ ...EMPTY, stops: [] }),
}));

type Spot = Pick<DraftStop, 'placeId' | 'position'>;

/** True if both are the same place of ours, or lie at the same point. */
export const isSamePlace = (a: Spot, b: Spot) =>
  a.placeId || b.placeId
    ? a.placeId === b.placeId
    : a.position.lat === b.position.lat && a.position.lng === b.position.lng;

/** False for a trip that starts now, also because its time has passed. */
export const isUpcoming = (departAt: string | null): departAt is string =>
  departAt !== null && Date.parse(departAt) > Date.now();

/** What the user calls the stop, or its own name. */
export const nameOf = (stop: Pick<DraftStop, 'label' | 'name'>) => stop.label ?? stop.name;
