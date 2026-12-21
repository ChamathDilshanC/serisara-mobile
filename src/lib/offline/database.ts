/**
 * @file database.ts
 * @description The SQLite database of the app. It holds our own content, and the trips and
 *   places that the user saved.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/offline/database
 */
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

export type Database = SQLiteDatabase;

export const TABLES = ['packs', 'pack_places', 'trips', 'favorites', 'outbox', 'last_explore'];

/** One entry per version. Never change an entry that has been released; add a new one. */
const MIGRATIONS = [
  `
  create table packs (
    region_id text primary key,
    name text not null,
    version integer not null,
    places_count integer not null,
    saved_at text not null
  ) strict;
  create table pack_places (
    region_id text not null,
    place_id text not null,
    place text not null,
    primary key (region_id, place_id)
  ) strict;
  create table trips (
    id text primary key,
    user_id text not null,
    server_id text unique,
    title text not null,
    travel_mode text not null,
    stops text not null,
    changed_at text not null,
    server_changed_at text,
    is_refused integer not null default 0,
    is_deleted integer not null default 0
  ) strict;
  create index trips_by_user on trips (user_id, changed_at);
  create table favorites (
    user_id text not null,
    place_id text not null,
    saved_at text not null,
    place text,
    copied_at text,
    primary key (user_id, place_id)
  ) strict;
  create table outbox (
    id integer primary key autoincrement,
    user_id text not null,
    kind text not null,
    target text not null,
    body text not null,
    idempotency_key text not null,
    created_at text not null
  ) strict;
  create index outbox_by_target on outbox (user_id, target);
  `,
  `
  create table last_explore (
    user_id text primary key,
    content text not null
  ) strict;
  `,
  'alter table trips add column depart_at text',
];

let opening: Promise<Database> | null = null;

async function open() {
  const database = await openDatabaseAsync('serisara.db');
  const row = await database.getFirstAsync<{ user_version: number }>('pragma user_version');
  for (let version = row?.user_version ?? 0; version < MIGRATIONS.length; version += 1) {
    await database.withTransactionAsync(async () => {
      await database.execAsync(
        `${MIGRATIONS[version] ?? ''}; pragma user_version = ${version + 1}`,
      );
    });
  }
  return database;
}

/** Opens the database at the first call. A failed try is repeated at the next call. */
export function getDatabase(): Promise<Database> {
  opening ??= open().catch((error: unknown) => {
    opening = null;
    throw error;
  });
  return opening;
}

let last: Promise<unknown> = Promise.resolve();

/**
 * Runs a task completely or not at all.
 *
 * All parts of the app share one connection, so transactions wait for each other here. Every
 * change must go through this function. A task must not call it again.
 */
export function transaction<T>(task: (database: Database) => Promise<T>): Promise<T> {
  const run = last.then(async () => {
    const database = await getDatabase();
    const results: T[] = [];
    await database.withTransactionAsync(async () => {
      results.push(await task(database));
    });
    return results[0] as T;
  });
  last = run.catch(() => undefined);
  return run;
}
