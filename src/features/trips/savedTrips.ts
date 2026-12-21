/**
 * @file savedTrips.ts
 * @description Saved trips on the device and their way to the API and back.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module features/trips/savedTrips
 */
import { randomUUID } from 'expo-crypto';

import { api, type Schemas, unwrap } from '@/lib/api';
import type { Position } from '@/lib/geo';
import { enqueue, getDatabase, type OutboxHandler, transaction } from '@/lib/offline';
import { isSignedIn } from '@/stores/session';
import type { DraftStop, NewStop, TravelMode } from '@/stores/tripDraft';

export interface SavedStop {
  /** The user's own name for the stop, or the name of a place that is not ours. */
  label: string | null;
  placeId: string | null;
  /** Name of our own place. */
  placeName: string | null;
  position: Position;
  dwellMinutes: number;
}

export interface SavedTrip {
  /** Made on this device. The server has its own ID. */
  id: string;
  title: string;
  travelMode: TravelMode;
  /** When the trip starts, or null if that is open. It can be in the past. */
  departAt: string | null;
  stops: SavedStop[];
  /** True while a change waits to be sent. */
  isPending: boolean;
  /** The server did not accept the last change. */
  isRefused: boolean;
}

interface TripBody {
  title: string;
  travel_mode: TravelMode;
  /** Missing in changes that waited since before trips had a start time. */
  depart_at?: string | null;
  stops: Schemas['TripStopInput'][];
}

/** Fewer than any user has, so that a fault cannot fill the device. */
const MAX_TRIPS = 200;
const PAGE_SIZE = 50;
/** The longest label the API accepts. Names of addresses can be longer. */
const MAX_LABEL_LENGTH = 200;

function fromDraft({ label, name, placeId, position, dwellMinutes }: DraftStop): SavedStop {
  return {
    // Our own places keep their name on the server, where it can still change.
    label: label ?? (placeId ? null : name.slice(0, MAX_LABEL_LENGTH)),
    placeId,
    placeName: placeId ? name : null,
    position,
    dwellMinutes,
  };
}

const fromServer = (stop: Schemas['TripStop']): SavedStop => ({
  label: stop.label,
  placeId: stop.place_id,
  placeName: stop.place_name,
  position: { lat: stop.lat, lng: stop.lng },
  dwellMinutes: stop.dwell_minutes,
});

const toInput = (stop: SavedStop): Schemas['TripStopInput'] => ({
  label: stop.label,
  dwell_minutes: stop.dwellMinutes,
  ...(stop.placeId ? { place_id: stop.placeId } : stop.position),
});

/** Turns a saved stop into one that can be shown, planned and routed. */
export function toNewStop({ label, placeName, ...stop }: SavedStop): NewStop {
  const { lat, lng } = stop.position;
  // Without any name, for example because our place was deleted, the position is the name.
  return { ...stop, label, name: placeName ?? label ?? `${lat.toFixed(4)}, ${lng.toFixed(4)}` };
}

const COLUMNS = `id, title, travel_mode, depart_at, stops, is_refused,
  exists (select 1 from outbox where outbox.user_id = trips.user_id and target = trips.id)
    as is_pending`;

interface Row {
  id: string;
  title: string;
  travel_mode: TravelMode;
  depart_at: string | null;
  stops: string;
  is_refused: number;
  is_pending: number;
}

const toTrip = (row: Row): SavedTrip => ({
  id: row.id,
  title: row.title,
  travelMode: row.travel_mode,
  departAt: row.depart_at,
  // Test versions stored places from Google without a position. Nothing can be done with those.
  stops: (JSON.parse(row.stops) as SavedStop[]).filter(({ position }) => position),
  isPending: row.is_pending === 1,
  isRefused: row.is_refused === 1,
});

/** The most recently changed first. */
export async function listTrips(userId: string): Promise<SavedTrip[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<Row>(
    `select ${COLUMNS} from trips where user_id = ? and is_deleted = 0 order by changed_at desc`,
    [userId],
  );
  return rows.map(toTrip);
}

/**
 * Stores a trip on the device and queues it for the server.
 *
 * @param id - Of the trip to change, or null for a new one.
 * @returns The ID of the trip.
 */
export async function saveTrip(
  userId: string,
  id: string | null,
  trip: { title: string; travelMode: TravelMode; departAt: string | null; stops: DraftStop[] },
): Promise<string> {
  const stops = trip.stops.map(fromDraft);
  const body: TripBody = {
    title: trip.title,
    travel_mode: trip.travelMode,
    depart_at: trip.departAt,
    stops: stops.map(toInput),
  };
  const target = id ?? randomUUID();
  await transaction(async (database) => {
    // Without a server ID and without a waiting "create", the server never got this trip.
    const known = await database.getFirstAsync<{ is_known: number }>(
      `select server_id is not null or exists (
         select 1 from outbox where target = trips.id and kind = 'trip.create'
       ) as is_known from trips where id = ?`,
      [target],
    );
    await database.runAsync(
      `insert into trips (id, user_id, title, travel_mode, depart_at, stops, changed_at)
       values (?, ?, ?, ?, ?, ?, ?)
       on conflict (id) do update set title = excluded.title, travel_mode = excluded.travel_mode,
         depart_at = excluded.depart_at, stops = excluded.stops, changed_at = excluded.changed_at,
         is_refused = 0`,
      [
        target,
        userId,
        trip.title,
        trip.travelMode,
        trip.departAt,
        JSON.stringify(stops),
        new Date().toISOString(),
      ],
    );
    const kind = known?.is_known ? 'trip.update' : 'trip.create';
    await enqueue(database, { userId, kind, target, body });
  });
  return target;
}

export async function deleteTrip(userId: string, id: string) {
  await transaction(async (database) => {
    // The row stays until the server knows, because it holds the server's ID.
    await database.runAsync('update trips set is_deleted = 1 where id = ?', [id]);
    await enqueue(database, { userId, kind: 'trip.delete', target: id, body: null });
  });
}

async function readServerId(id: string) {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ server_id: string | null }>(
    'select server_id from trips where id = ?',
    [id],
  );
  return row?.server_id ?? null;
}

const rememberServer = (id: string, trip: Schemas['Trip']) =>
  transaction((database) =>
    database.runAsync('update trips set server_id = ?, server_changed_at = ? where id = ?', [
      trip.id,
      trip.updated_at,
      id,
    ]),
  );

const markRefused: OutboxHandler['onRefused'] = async ({ target }) => {
  await transaction((database) =>
    database.runAsync('update trips set is_refused = 1 where id = ?', [target]),
  );
};

const forget = (id: string) =>
  transaction((database) => database.runAsync('delete from trips where id = ?', [id]));

export const tripHandlers = {
  'trip.create': {
    async send({ target, body, idempotencyKey }) {
      const created = await unwrap(
        api.POST('/v1/trips', {
          params: { header: { 'idempotency-key': idempotencyKey } },
          body: { ...(body as TripBody), is_public: false },
        }),
      );
      await rememberServer(target, created);
    },
    onRefused: markRefused,
  },
  'trip.update': {
    async send({ target, body }) {
      const serverId = await readServerId(target);
      // Its "create" was refused, and the trip is already marked.
      if (!serverId) return;
      const { stops, ...fields } = body as TripBody;
      const path = { trip_id: serverId };
      await unwrap(api.PATCH('/v1/trips/{trip_id}', { params: { path }, body: fields }));
      const changed = await unwrap(
        api.PUT('/v1/trips/{trip_id}/stops', { params: { path }, body: { stops } }),
      );
      await rememberServer(target, changed);
    },
    onRefused: markRefused,
  },
  'trip.delete': {
    async send({ target }) {
      const serverId = await readServerId(target);
      if (serverId) {
        await unwrap(
          api.DELETE('/v1/trips/{trip_id}', { params: { path: { trip_id: serverId } } }),
        );
      }
      await forget(target);
    },
    // Already deleted on another device.
    onRefused: ({ target }) => forget(target).then(() => undefined),
  },
} satisfies Record<string, OutboxHandler>;

async function store(userId: string, trip: Schemas['Trip']) {
  await transaction(async (database) => {
    if (!isSignedIn(userId)) return;
    await database.runAsync(
      `insert into trips
         (id, user_id, server_id, title, travel_mode, depart_at, stops, changed_at,
          server_changed_at)
       values (?, ?, ?, ?, ?, ?, ?, ?, ?)
       on conflict (server_id) do update set title = excluded.title,
         travel_mode = excluded.travel_mode, depart_at = excluded.depart_at,
         stops = excluded.stops,
         changed_at = excluded.changed_at, server_changed_at = excluded.server_changed_at
       -- A change that was made meanwhile wins.
       where not exists (select 1 from outbox where target = trips.id)`,
      [
        randomUUID(),
        userId,
        trip.id,
        trip.title,
        trip.travel_mode,
        trip.depart_at,
        JSON.stringify(trip.stops.map(fromServer)),
        trip.updated_at,
        trip.updated_at,
      ],
    );
  });
}

/** Brings the trips of the device in line with those of the server. Call it after the push. */
export async function pullTrips(userId: string) {
  const summaries: Schemas['TripSummary'][] = [];
  let cursor: string | null = null;
  do {
    const query: { limit: number; cursor?: string } = { limit: PAGE_SIZE };
    if (cursor) query.cursor = cursor;
    const page: Schemas['TripPage'] = await unwrap(api.GET('/v1/trips', { params: { query } }));
    summaries.push(...page.trips);
    cursor = page.next_cursor;
  } while (cursor && summaries.length < MAX_TRIPS);

  const database = await getDatabase();
  const rows = await database.getAllAsync<{ server_id: string; server_changed_at: string }>(
    'select server_id, server_changed_at from trips where user_id = ? and server_id is not null',
    [userId],
  );
  const known = new Map(rows.map((row) => [row.server_id, row.server_changed_at]));
  for (const { id, updated_at } of summaries) {
    if (known.get(id) === updated_at) continue;
    await store(
      userId,
      await unwrap(api.GET('/v1/trips/{trip_id}', { params: { path: { trip_id: id } } })),
    );
  }
  // With more pages left, a missing trip may be on one of them.
  if (cursor) return;
  await transaction((db) =>
    db.runAsync(
      `delete from trips where user_id = ? and server_id is not null
         and server_id not in (select value from json_each(?))
         and id not in (select target from outbox where user_id = ?)`,
      [userId, JSON.stringify(summaries.map(({ id }) => id)), userId],
    ),
  );
}
