/**
 * @file trips.ts
 * @description Trips of mock mode. They live in memory and are gone after a restart.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/api/mock/trips
 */
import { storage } from '@/lib/storage';

import type { Schemas } from '../client';
import { PLACES } from './places';

type Trip = Schemas['Trip'];

interface Memory {
  counter: number;
  trips: Trip[];
  /** Trip IDs by idempotency key. */
  createdByKey: Record<string, string>;
}

const STORAGE_KEY = 'mock-trips';
let memory: Memory | null = null;

/** Survives a restart like a real server. Otherwise the app would think all trips were deleted. */
function getMemory(): Memory {
  const text = memory ? null : storage.getItem(STORAGE_KEY);
  memory ??= typeof text === 'string' ? JSON.parse(text) : null;
  memory ??= { counter: 0, trips: [], createdByKey: {} };
  return memory;
}

function keep(trip: Trip) {
  const { trips } = getMemory();
  const index = trips.findIndex(({ id }) => id === trip.id);
  if (index < 0) trips.push(trip);
  else trips[index] = trip;
  void storage.setItem(STORAGE_KEY, JSON.stringify(memory));
  return trip;
}

function nextId(kind: string) {
  const state = getMemory();
  state.counter += 1;
  return `00000000-0000-4000-${kind}-${String(state.counter).padStart(12, '0')}`;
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
  const summaries = [...getMemory().trips]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .map(({ stops: _stops, route: _route, ...rest }) => rest);
  return { trips: summaries, next_cursor: null };
}

export function readTrip(id: string) {
  return getMemory().trips.find((trip) => trip.id === id);
}

export function createTrip(input: Schemas['TripCreate'], key: string | null): Trip {
  const { createdByKey } = getMemory();
  const known = readTrip(createdByKey[key ?? ''] ?? '');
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
  if (key) createdByKey[key] = trip.id;
  return keep(trip);
}

export function updateTrip(trip: Trip, changes: Schemas['TripUpdate']): Trip {
  const updated: Trip = {
    ...trip,
    title: changes.title ?? trip.title,
    travel_mode: changes.travel_mode ?? trip.travel_mode,
    depart_at: changes.depart_at === undefined ? trip.depart_at : changes.depart_at,
    updated_at: new Date().toISOString(),
  };
  return keep(updated);
}

export function replaceStops(trip: Trip, inputs: Schemas['TripStopInput'][]): Trip {
  const stops = toStops(inputs);
  const updated = {
    ...trip,
    stops,
    stop_count: stops.length,
    updated_at: new Date().toISOString(),
  };
  return keep(updated);
}

/** Deletes the trips of the account. New ones still get fresh IDs. */
export function forgetTrips() {
  memory = { counter: getMemory().counter, trips: [], createdByKey: {} };
  storage.removeItem(STORAGE_KEY);
}

export function deleteTrip(id: string) {
  const state = getMemory();
  state.trips = state.trips.filter((trip) => trip.id !== id);
  void storage.setItem(STORAGE_KEY, JSON.stringify(state));
}
