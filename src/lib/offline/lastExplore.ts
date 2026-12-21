/**
 * @file lastExplore.ts
 * @description The last answer of the Explore tab with its weather, for the time without a connection.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module lib/offline/lastExplore
 */
import type { Schemas } from '@/lib/api';
import type { Position } from '@/lib/geo';

import { getDatabase, transaction } from './database';

export interface LastExplore {
  /** Null for the surroundings of the user. */
  areaName: string | null;
  position: Position;
  radius: Schemas['ExploreRadius'];
  category: Schemas['ExploreCategory'] | null;
  answer: Schemas['ExploreResponse'];
  /** By the area that a place lies in. */
  summaries: Record<string, Schemas['WeatherSummary'] | null>;
  weather: Schemas['Weather'] | null;
  /** When the answer arrived, in milliseconds. */
  savedAt: number;
}

/** Replaces the answer before. Guests have an empty user ID. */
export const saveLastExplore = (userId: string, last: LastExplore) =>
  transaction((database) =>
    database.runAsync('insert or replace into last_explore (user_id, content) values (?, ?)', [
      userId,
      JSON.stringify(last),
    ]),
  );

export async function readLastExplore(userId: string): Promise<LastExplore | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ content: string }>(
    'select content from last_explore where user_id = ?',
    [userId],
  );
  return row ? (JSON.parse(row.content) as LastExplore) : null;
}
