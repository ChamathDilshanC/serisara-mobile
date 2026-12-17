/**
 * @file expo-sqlite.ts
 * @description Runs the app's SQL for real in tests, in the SQLite that comes with Node.js.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module __mocks__/expo-sqlite
 */
type Values = Record<string, unknown> | unknown[];

interface Statement {
  all: (...values: unknown[]) => object[];
  run: (...values: unknown[]) => { changes: number; lastInsertRowid: number };
}
interface NodeDatabase {
  exec: (sql: string) => void;
  prepare: (sql: string) => Statement;
}

const { DatabaseSync } = jest.requireActual<{ DatabaseSync: new (path: string) => NodeDatabase }>(
  'node:sqlite',
);

const spread = (values: Values = []) => (Array.isArray(values) ? values : [values]);

export async function openDatabaseAsync() {
  const database = new DatabaseSync(':memory:');
  const all = (sql: string, values?: Values) =>
    database
      .prepare(sql)
      .all(...spread(values))
      .map((row) => ({ ...row }));
  return {
    execAsync: async (sql: string) => database.exec(sql),
    runAsync: async (sql: string, values?: Values) => database.prepare(sql).run(...spread(values)),
    getAllAsync: async (sql: string, values?: Values) => all(sql, values),
    getFirstAsync: async (sql: string, values?: Values) => all(sql, values)[0] ?? null,
    withTransactionAsync: async (task: () => Promise<void>) => {
      database.exec('begin');
      try {
        await task();
        database.exec('commit');
      } catch (error) {
        database.exec('rollback');
        throw error;
      }
    },
  };
}
