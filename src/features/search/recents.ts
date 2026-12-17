/**
 * @file recents.ts
 * @description Recent searches on this device: our own places and what the user typed. Never
 *   anything from Google.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/search/recents
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { storage } from '@/lib/storage';

export type Recent = { type: 'place'; id: string; name: string } | { type: 'query'; text: string };

const MAX_RECENTS = 8;

interface Recents {
  items: Recent[];
  add: (item: Recent) => void;
  clear: () => void;
}

const keyOf = (item: Recent) =>
  item.type === 'place' ? `place:${item.id}` : `query:${item.text.toLowerCase()}`;

export const useRecents = create<Recents>()(
  persist(
    (set) => ({
      items: [],
      add: (item) =>
        set(({ items }) => ({
          items: [item, ...items.filter((other) => keyOf(other) !== keyOf(item))].slice(
            0,
            MAX_RECENTS,
          ),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: 'recent-searches', storage: createJSONStorage(() => storage), version: 1 },
  ),
);
