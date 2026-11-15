export const HISTORY_CAP = 50;
export const PAGE_SIZE = 30;
export const LOW_QUEUE_THRESHOLD = 10;
export const IMAGE_MAX_DIM = 1080;
export const SWIPE_THRESHOLD = 0.30;
export const BATCH_DELETE_CHUNK_SIZE = 150;

/**
 * Robust JSON serialization helpers for Set<string>
 * Resolves Gap 5: Set becomes {} if passed bare to JSON.stringify
 */
export const serializeSet = (set: Set<string>): string => {
  return JSON.stringify(Array.from(set));
};

export const deserializeSet = (raw: string | null | undefined): Set<string> => {
  if (!raw) return new Set<string>();
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set<string>(parsed);
    }
    return new Set<string>();
  } catch {
    return new Set<string>();
  }
};
