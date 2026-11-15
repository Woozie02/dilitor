import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MediaItem, SwipeAction, TimeframeFilter } from '../types/media';
import { HISTORY_CAP, serializeSet, deserializeSet } from '../constants/config';
import { fetchMediaPage, deleteMediaAssetsBatch } from '../services/mediaLibrary';

export interface MediaStoreState {
  queue: MediaItem[];
  keepIds: Set<string>;
  trashQueue: MediaItem[];
  history: SwipeAction[];
  hasNextPage: boolean;
  endCursor?: string;
  isLoading: boolean;
  error: string | null;
  timeframe: TimeframeFilter | null;
  startPicture: MediaItem | null;

  // Actions
  loadInitialAssets: () => Promise<void>;
  loadNextPage: () => Promise<void>;
  setTimeframe: (filter: TimeframeFilter | null) => Promise<void>;
  setStartPicture: (picture: MediaItem | null) => Promise<void>;
  swipeLeftKeep: (item: MediaItem) => void;
  swipeRightDelete: (item: MediaItem) => void;
  undoLastSwipe: () => void;
  removeFromTrash: (id: string) => void;
  commitDeletions: () => Promise<boolean>;
  clearError: () => void;
}

export const useMediaStore = create<MediaStoreState>()(
  persist(
    (set, get) => ({
      queue: [],
      keepIds: new Set<string>(),
      trashQueue: [],
      history: [],
      hasNextPage: true,
      endCursor: undefined,
      isLoading: false,
      error: null,
      timeframe: null,
      startPicture: null,

      clearError: () => set({ error: null }),

      setTimeframe: async (filter: TimeframeFilter | null) => {
        set({
          timeframe: filter,
          startPicture: null,
          queue: [],
          endCursor: undefined,
          hasNextPage: true,
        });
        await get().loadInitialAssets();
      },

      setStartPicture: async (picture: MediaItem | null) => {
        set({
          startPicture: picture,
          timeframe: null,
          queue: [],
          endCursor: undefined,
          hasNextPage: true,
        });
        await get().loadInitialAssets();
      },

      loadInitialAssets: async () => {
        const { isLoading, keepIds, trashQueue, timeframe, startPicture } = get();
        if (isLoading) return;

        set({ isLoading: true, error: null });
        const customStartTimestamp = startPicture ? startPicture.creationTime : null;
        const res = await fetchMediaPage(undefined, undefined, timeframe, customStartTimestamp);
        
        if (res.ok) {
          const trashSet = new Set(trashQueue.map((i) => i.id));
          const seen = new Set<string>();
          const filtered: MediaItem[] = [];

          for (const asset of res.data.assets) {
            if (!keepIds.has(asset.id) && !trashSet.has(asset.id) && !seen.has(asset.id)) {
              seen.add(asset.id);
              filtered.push(asset);
            }
          }

          set({
            queue: filtered,
            hasNextPage: res.data.hasNextPage,
            endCursor: res.data.endCursor,
            isLoading: false,
          });

          // Proactively load next page if filtered queue is low
          if (filtered.length < 10 && res.data.hasNextPage) {
            get().loadNextPage();
          }
        } else {
          set({ isLoading: false, error: res.message });
        }
      },

      loadNextPage: async () => {
        const { isLoading, hasNextPage, endCursor, keepIds, trashQueue, queue, timeframe, startPicture } = get();
        if (isLoading || !hasNextPage) return;

        set({ isLoading: true, error: null });
        const customStartTimestamp = startPicture ? startPicture.creationTime : null;
        const res = await fetchMediaPage(endCursor, undefined, timeframe, customStartTimestamp);
        
        if (res.ok) {
          const trashSet = new Set(trashQueue.map((i) => i.id));
          const existingIds = new Set(queue.map((i) => i.id));
          const newItems: MediaItem[] = [];

          for (const asset of res.data.assets) {
            if (!keepIds.has(asset.id) && !trashSet.has(asset.id) && !existingIds.has(asset.id)) {
              existingIds.add(asset.id);
              newItems.push(asset);
            }
          }

          set({
            queue: [...queue, ...newItems],
            hasNextPage: res.data.hasNextPage,
            endCursor: res.data.endCursor,
            isLoading: false,
          });
        } else {
          set({ isLoading: false, error: res.message });
        }
      },

      swipeLeftKeep: (item: MediaItem) => {
        const { queue, keepIds, history } = get();
        const nextQueue = queue.filter((i) => i.id !== item.id);
        const nextKeepIds = new Set(keepIds);
        nextKeepIds.add(item.id);

        const newAction: SwipeAction = {
          item,
          decision: 'keep',
          timestamp: Date.now(),
        };

        const nextHistory = [newAction, ...history].slice(0, HISTORY_CAP);

        set({
          queue: nextQueue,
          keepIds: nextKeepIds,
          history: nextHistory,
        });

        // Background prefetch if queue is low
        if (nextQueue.length < 10 && get().hasNextPage) {
          get().loadNextPage();
        }
      },

      swipeRightDelete: (item: MediaItem) => {
        const { queue, trashQueue, history } = get();
        const nextQueue = queue.filter((i) => i.id !== item.id);
        const nextTrash = [...trashQueue, item];

        const newAction: SwipeAction = {
          item,
          decision: 'delete',
          timestamp: Date.now(),
        };

        const nextHistory = [newAction, ...history].slice(0, HISTORY_CAP);

        set({
          queue: nextQueue,
          trashQueue: nextTrash,
          history: nextHistory,
        });

        // Background prefetch if queue is low
        if (nextQueue.length < 10 && get().hasNextPage) {
          get().loadNextPage();
        }
      },

      undoLastSwipe: () => {
        const { history, queue, keepIds, trashQueue } = get();
        if (history.length === 0) return;

        const [lastAction, ...remainingHistory] = history;
        const { item, decision } = lastAction;

        let nextKeepIds = keepIds;
        let nextTrash = trashQueue;

        if (decision === 'keep') {
          nextKeepIds = new Set(keepIds);
          nextKeepIds.delete(item.id);
        } else {
          nextTrash = trashQueue.filter((i) => i.id !== item.id);
        }

        // Avoid adding duplicate item to queue
        const sanitizedQueue = queue.filter((i) => i.id !== item.id);

        set({
          queue: [item, ...sanitizedQueue],
          keepIds: nextKeepIds,
          trashQueue: nextTrash,
          history: remainingHistory,
        });
      },

      removeFromTrash: (id: string) => {
        const { trashQueue } = get();
        set({
          trashQueue: trashQueue.filter((i) => i.id !== id),
        });
      },

      commitDeletions: async () => {
        const { trashQueue } = get();
        if (trashQueue.length === 0) return true;

        const idsToDelete = trashQueue.map((i) => i.id);
        const res = await deleteMediaAssetsBatch(idsToDelete);

        if (res.ok) {
          set({
            trashQueue: [],
            history: get().history.filter((h) => h.decision !== 'delete'),
          });
          return true;
        } else {
          set({ error: res.message });
          return false;
        }
      },
    }),
    {
      name: 'dilitor-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        keepIds: serializeSet(state.keepIds),
        trashQueue: state.trashQueue,
      }),
      onRehydrateStorage: () => (state) => {
        if (state && typeof state.keepIds === 'string') {
          state.keepIds = deserializeSet(state.keepIds);
        } else if (state && !(state.keepIds instanceof Set)) {
          state.keepIds = new Set<string>();
        }
      },
    }
  )
);
