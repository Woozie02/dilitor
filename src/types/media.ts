export type MediaItemType = 'photo' | 'video';
export type MediaTypeFilter = 'all' | 'photo' | 'video';

export interface MediaItem {
  id: string;
  uri: string;
  mediaType: MediaItemType;
  creationTime: number;
  duration?: number;
  filename: string;
  width?: number;
  height?: number;
}

export type SwipeDecision = 'keep' | 'delete';

export interface SwipeAction {
  item: MediaItem;
  decision: SwipeDecision;
  timestamp: number;
}

export type PermissionState =
  | 'undetermined'
  | 'granted'
  | 'limited'
  | 'denied';

export type MediaServiceError =
  | 'permission_denied'
  | 'limited_access'
  | 'fetch_failed'
  | 'delete_failed'
  | 'empty_assets';

export type Result<T, E = MediaServiceError> =
  | { ok: true; data: T }
  | { ok: false; error: E; message: string };

export interface PaginatedAssets {
  assets: MediaItem[];
  hasNextPage: boolean;
  endCursor?: string;
  totalCount: number;
}

export interface TimeframeFilter {
  id: string;
  label: string;
  year?: number | null;
  month?: number | null; // 0-11
  mediaType?: MediaTypeFilter;
  createdAfter?: number;  // timestamp in ms
  createdBefore?: number; // timestamp in ms
}
