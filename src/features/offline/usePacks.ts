/**
 * @file usePacks.ts
 * @description Available and stored guide packs in one list, and running downloads.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/offline/usePacks
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { create } from 'zustand';

import { api, unwrap } from '@/lib/api';
import { useSession } from '@/stores/session';

import { downloadPack, listPacks, type Region, removePack } from './packs';

const STORED = ['packs'];

export interface PackItem extends Region {
  state: 'available' | 'stored' | 'outdated';
}

/** The stored packs are listed even if the API cannot be reached. */
export function usePacks() {
  const isMember = useSession((state) => state.status === 'member');
  const regions = useQuery({
    queryKey: ['regions'],
    queryFn: async ({ signal }) =>
      (await unwrap(api.GET('/v1/offline/regions', { signal }))).regions,
    // The API has them for signed-in users only. Stored ones stay usable after signing out.
    enabled: isMember,
    refetchOnReconnect: 'always',
  });
  const stored = useQuery({ queryKey: STORED, queryFn: listPacks });

  const available = regions.data ?? [];
  const packs = stored.data ?? [];
  const items: PackItem[] = [
    ...available.map((region) => {
      const pack = packs.find(({ id }) => id === region.id);
      const isCurrent = pack && pack.version >= region.version;
      return { ...region, state: isCurrent ? 'stored' : pack ? 'outdated' : 'available' } as const;
    }),
    // Unknown to the API now, or the API cannot be asked.
    ...packs
      .filter((pack) => !available.some(({ id }) => id === pack.id))
      .map((pack) => ({ ...pack, state: 'stored' }) as const),
  ];
  return {
    items,
    isLoading: stored.isPending || (regions.isLoading && packs.length === 0),
    error: regions.error,
    retry: () => void regions.refetch(),
  };
}

type Download = { share: number } | 'failed';

interface Downloads {
  byRegion: Record<string, Download | undefined>;
  set: (regionId: string, download: Download | undefined) => void;
}

/** Outside of the screen, because a download goes on when the user leaves it. */
const useDownloads = create<Downloads>()((set) => ({
  byRegion: {},
  set: (regionId, download) =>
    set(({ byRegion }) => ({ byRegion: { ...byRegion, [regionId]: download } })),
}));

export function useDownload(regionId: string) {
  const client = useQueryClient();
  const state = useDownloads(({ byRegion }) => byRegion[regionId]);
  const start = async () => {
    const { set } = useDownloads.getState();
    set(regionId, { share: 0 });
    try {
      await downloadPack(regionId, (share) => set(regionId, { share }));
      set(regionId, undefined);
    } catch {
      // The reason does not matter to the user: the row offers another try.
      set(regionId, 'failed');
    }
    await client.invalidateQueries({ queryKey: STORED });
  };
  return {
    share: typeof state === 'object' ? state.share : null,
    hasFailed: state === 'failed',
    start: () => void start(),
  };
}

export function useRemovePack() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: removePack,
    onSettled: () => client.invalidateQueries({ queryKey: STORED }),
  });
}
