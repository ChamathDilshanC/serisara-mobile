/**
 * @file outbox.test.ts
 * @description Changes are sent once, in order, and are never lost because of a bad connection.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module lib/offline/__tests__/outbox
 */
import { ApiError } from '@/lib/api';

import { getDatabase, transaction } from '../database';
import { countPending, enqueue, type OutboxEntry, type OutboxHandler, pushOutbox } from '../outbox';

const sent: string[] = [];
const send = jest.fn<Promise<void>, [OutboxEntry]>();
const onRefused = jest.fn(async () => undefined);
const handler: OutboxHandler = { send, onRefused };
const handlers = {
  'trip.create': handler,
  'trip.update': handler,
  'trip.delete': handler,
  favorite: handler,
};
const push = () => pushOutbox('u1', handlers);
const add = (target: string, userId = 'u1') =>
  transaction((database) =>
    enqueue(database, { userId, kind: 'favorite', target, body: { target } }),
  );
const failure = (type: string, status: number) => new ApiError({ type, status, detail: type });

beforeEach(async () => {
  sent.length = 0;
  send.mockReset().mockImplementation(async ({ target }) => void sent.push(target));
  await transaction((database) => database.runAsync('delete from outbox'));
});

test('sends in the order of the changes, and only those of the user', async () => {
  await add('a');
  await add('other', 'u2');
  await add('b');
  expect(await push()).toBe(true);
  expect(sent).toEqual(['a', 'b']);
  expect(await countPending('u1')).toBe(0);
  expect(await countPending('u2')).toBe(1);
});

test.each([
  ['no connection', failure('network', 0)],
  ['a busy service', failure('service_unavailable', 503)],
  ['a rate limit', failure('rate_limited', 429)],
  ['an expired session', failure('unauthorized', 401)],
  ['a fault of our own', new TypeError('oops')],
])('%s keeps the entry, its key and the order', async (_name, error) => {
  await add('a');
  await add('b');
  send.mockRejectedValueOnce(error);
  expect(await push()).toBe(false);
  expect(await countPending('u1')).toBe(2);
  expect(await push()).toBe(true);
  expect(sent).toEqual(['a', 'b']);
  const keys = send.mock.calls.map(([entry]) => entry.idempotencyKey);
  expect(keys[0]).toBe(keys[1]);
  expect(keys[2]).not.toBe(keys[0]);
  expect(onRefused).not.toHaveBeenCalled();
});

test('a final refusal does not block the changes after it', async () => {
  await add('a');
  await add('b');
  send.mockRejectedValueOnce(failure('validation_failed', 422));
  expect(await push()).toBe(true);
  expect(onRefused).toHaveBeenCalledTimes(1);
  expect(sent).toEqual(['b']);
});

test('a failed transaction leaves nothing, and the next one still runs', async () => {
  const broken = transaction(async (database) => {
    await enqueue(database, { userId: 'u1', kind: 'favorite', target: 'x', body: null });
    throw new Error('stop');
  });
  const next = add('y');
  await expect(broken).rejects.toThrow('stop');
  await next;
  const rows = await (await getDatabase()).getAllAsync('select target from outbox');
  expect(rows).toEqual([{ target: 'y' }]);
});
