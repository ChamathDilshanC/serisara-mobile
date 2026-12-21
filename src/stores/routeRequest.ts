/**
 * @file routeRequest.ts
 * @description What the route screen shows. In memory only.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module stores/routeRequest
 */
import { create } from 'zustand';

import type { DraftStop, TravelMode } from './tripDraft';

export interface RouteRequest {
  /** At least two: the first is the start, the last the destination. */
  stops: DraftStop[];
  travelMode: TravelMode;
  /** As an ISO time. Null to start now. */
  departAt: string | null;
  isBestOrder: boolean;
  /** True if the stops belong to the trip draft, so a better order can be kept. */
  isDraft: boolean;
}

interface RouteRequestStore {
  request: RouteRequest | null;
  setRequest: (request: RouteRequest) => void;
}

/** A store and not route parameters, because parameters end up in links and histories. */
export const useRouteRequest = create<RouteRequestStore>()((set) => ({
  request: null,
  setRequest: (request) => set({ request }),
}));
