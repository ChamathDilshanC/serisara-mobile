/**
 * @file outbox.ts
 * @description Changes that still have to reach a server, in the order in which the user made
 *   them.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module lib/offline/outbox
 */
import { randomUUID } from 'expo-crypto';

import { ApiError } from '@/lib/api';

import { type Database, getDatabase, transaction } from './database';

export type OutboxKind = 'trip.create' | 'trip.update' | 'trip.delete' | 'favorite';

export interface OutboxEntry {
  id: number;
  userId: string;
  kind: OutboxKind;
  /** The trip or place that changes. */
  target: string;
  /** Exactly what is sent. It never changes, because a repeated key with another body is refused. */
  body: unknown;
  idempotencyKey: string;
}

export interface OutboxHandler {
  send: (entry: OutboxEntry) => Promise<void>;
  /** Called instead of a retry if the server will never accept the entry. */
  onRefused?: (entry: OutboxEntry) => Promise<void>;
}

const listeners = new Set<() => void>();

/** Reports new entries. Returns the clean-up. */
export function watchOutbox(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Tells the sync to start. Call it after the transaction that added an entry. */
export function announceChange() {
  listeners.forEach((listener) => listener());
}

/** Adds an entry. Takes the database, so that it belongs to the transaction of the change. */
export async function enqueue(
  database: Database,
  entry: Pick<OutboxEntry, 'userId' | 'kind' | 'target' | 'body'>,
) {
  await database.runAsync(
    `insert into outbox (user_id, kind, target, body, idempotency_key, created_at)
     values (?, ?, ?, ?, ?, ?)`,
    [
      entry.userId,
      entry.kind,
      entry.target,
      JSON.stringify(entry.body),
      randomUUID(),
      new Date().toISOString(),
    ],
  );
}

export async function countPending(userId: string): Promise<number> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ pending: number }>(
    'select count(*) as pending from outbox where user_id = ?',
    [userId],
  );
  return row?.pending ?? 0;
}

async function readNext(userId: string): Promise<OutboxEntry | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{
    id: number;
    kind: OutboxKind;
    target: string;
    body: string;
    idempotency_key: string;
  }>('select * from outbox where user_id = ? order by id limit 1', [userId]);
  if (!row) return null;
  return {
    id: row.id,
    userId,
    kind: row.kind,
    target: row.target,
    body: JSON.parse(row.body),
    idempotencyKey: row.idempotency_key,
  };
}

/** True if the server understood the request and will refuse it every time. */
function isFinal(error: unknown) {
  if (!(error instanceof ApiError) || error.isPassing) return false;
  const { status } = error;
  // 401: the session has to be renewed first. 408 and 429 ask for another try.
  return status >= 400 && status < 500 && ![401, 408, 429].includes(status);
}

/**
 * Sends the entries one after the other.
 *
 * @returns True if none is left, false if the rest has to wait for a better moment.
 */
export async function pushOutbox(
  userId: string,
  handlers: Record<OutboxKind, OutboxHandler>,
): Promise<boolean> {
  for (let entry = await readNext(userId); entry; entry = await readNext(userId)) {
    const { id, kind } = entry;
    try {
      await handlers[kind].send(entry);
    } catch (error) {
      if (!isFinal(error)) return false;
      await handlers[kind].onRefused?.(entry);
    }
    await transaction((database) => database.runAsync('delete from outbox where id = ?', [id]));
  }
  return true;
}

/** Forgets everything the user stored on this device, including changes that were never sent. */
export async function clearPersonalData(userId: string) {
  await transaction(async (database) => {
    for (const table of ['outbox', 'trips', 'favorites', 'last_explore']) {
      await database.runAsync(`delete from ${table} where user_id = ?`, [userId]);
    }
  });
}
