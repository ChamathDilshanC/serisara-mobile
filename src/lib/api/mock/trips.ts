/**
 * @file trips.ts
 * @description Trips of mock mode. They live in memory and are gone after a restart.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/api/mock/trips
 */
import type { Schemas } from '../client';
import { PLACES } from './places';

type Trip = Schemas['Trip'];

const trips = new Map<string, Trip>();
const createdByKey = new Map<string, string>();
let counter = 0;

function nextId(kind: string) {
  counter += 1;
  return `00000000-0000-4000-${kind}-${String(counter).padStart(12, '0')}`;
}

function toStops(inputs: Schemas['TripStopInput'][]): Schemas['TripStop'][] {
  return inputs.map((input, position) => {
    const curated = PLACES.find((place) => place.id === input.place_id);
    return {
      id: nextId('9000'),
      position,
      label: input.label ?? null,
      place_name: curated?.name ?? null,
      lat: curated?.lat ?? input.lat ?? null,
      lng: curated?.lng ?? input.lng ?? null,
      coords_source: curated ? 'serisara' : input.google_place_id ? 'google' : 'user',
      google_place_id: input.google_place_id ?? null,
      place_id: input.place_id ?? null,
      dwell_minutes: input.dwell_minutes,
    };
  });
}

/** Newest first, without stops, like the list of the API. */
export function listTrips(): Schemas['TripPage'] {
  const summaries = [...trips.values()]
    .reverse()
    .map(({ stops: _stops, route: _route, ...rest }) => rest);
  return { trips: summaries, next_cursor: null };
}

export function readTrip(id: string) {
  return trips.get(id);
}

export function createTrip(input: Schemas['TripCreate'], key: string | null): Trip {
  const known = trips.get(createdByKey.get(key ?? '') ?? '');
  if (known) return known;
  const now = new Date().toISOString();
  const stops = toStops(input.stops ?? []);
  const trip: Trip = {
    id: nextId('a000'),
    title: input.title,
    travel_mode: input.travel_mode,
    depart_at: input.depart_at ?? null,
    options: input.options ?? {},
    is_public: input.is_public,
    stop_count: stops.length,
    created_at: now,
    updated_at: now,
    stops,
  };
  trips.set(trip.id, trip);
  if (key) createdByKey.set(key, trip.id);
  return trip;
}

export function updateTrip(trip: Trip, changes: Schemas['TripUpdate']): Trip {
  const updated: Trip = {
    ...trip,
    title: changes.title ?? trip.title,
    travel_mode: changes.travel_mode ?? trip.travel_mode,
    depart_at: changes.depart_at === undefined ? trip.depart_at : changes.depart_at,
    updated_at: new Date().toISOString(),
  };
  trips.set(trip.id, updated);
  return updated;
}

export function replaceStops(trip: Trip, inputs: Schemas['TripStopInput'][]): Trip {
  const stops = toStops(inputs);
  const updated = {
    ...trip,
    stops,
    stop_count: stops.length,
    updated_at: new Date().toISOString(),
  };
  trips.set(trip.id, updated);
  return updated;
}

export function deleteTrip(id: string) {
  return trips.delete(id);
}
