import * as MediaLibrary from 'expo-media-library/legacy';
import { MediaItem, PaginatedAssets, Result, PermissionState, TimeframeFilter, MediaTypeFilter } from '../types/media';
import { PAGE_SIZE, BATCH_DELETE_CHUNK_SIZE } from '../constants/config';

/**
 * Checks current photo library permission status.
 */
export async function getLibraryPermissionStatus(): Promise<PermissionState> {
  try {
    const permissions = await MediaLibrary.getPermissionsAsync();
    if (permissions.granted) {
      if (permissions.accessPrivileges === 'limited') {
        return 'limited';
      }
      return 'granted';
    }
    if (permissions.status === 'undetermined' || permissions.canAskAgain) {
      return 'undetermined';
    }
    return 'denied';
  } catch {
    return 'denied';
  }
}

/**
 * Requests photo library permissions from the user.
 */
export async function requestLibraryPermissions(): Promise<PermissionState> {
  try {
    const permissions = await MediaLibrary.requestPermissionsAsync();
    if (permissions.granted) {
      if (permissions.accessPrivileges === 'limited') {
        return 'limited';
      }
      return 'granted';
    }
    return 'denied';
  } catch {
    return 'denied';
  }
}

/**
 * Fetches a paginated page of media assets (photos and videos),
 * sorted descending by creation time, with optional timeframe or custom start timestamp filtering.
 */
export async function fetchMediaPage(
  after?: string,
  pageSize: number = PAGE_SIZE,
  timeframe?: TimeframeFilter | null,
  customStartTimestamp?: number | null
): Promise<Result<PaginatedAssets>> {
  try {
    const status = await getLibraryPermissionStatus();
    if (status === 'denied') {
      return {
        ok: false,
        error: 'permission_denied',
        message: 'Photo library permission has been denied. Please allow access in Settings.',
      };
    }

    let mediaTypeOption = [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video];
    if (timeframe?.mediaType === 'photo') {
      mediaTypeOption = [MediaLibrary.MediaType.photo];
    } else if (timeframe?.mediaType === 'video') {
      mediaTypeOption = [MediaLibrary.MediaType.video];
    }

    const queryOptions: MediaLibrary.AssetsOptions = {
      first: pageSize,
      after: after || undefined,
      mediaType: mediaTypeOption,
      sortBy: [MediaLibrary.SortBy.creationTime],
    };

    // If starting from a specific photo, set createdBefore to that photo's creationTime
    if (customStartTimestamp) {
      queryOptions.createdBefore = customStartTimestamp;
    } else if (timeframe?.createdBefore) {
      queryOptions.createdBefore = timeframe.createdBefore;
    }

    if (timeframe?.createdAfter) {
      queryOptions.createdAfter = timeframe.createdAfter;
    }

    const pagedResult = await MediaLibrary.getAssetsAsync(queryOptions);

    const items: MediaItem[] = pagedResult.assets.map((asset) => ({
      id: asset.id,
      uri: asset.uri,
      mediaType: asset.mediaType === MediaLibrary.MediaType.video ? 'video' : 'photo',
      creationTime: asset.creationTime,
      duration: asset.duration,
      filename: asset.filename,
      width: asset.width,
      height: asset.height,
    }));

    return {
      ok: true,
      data: {
        assets: items,
        hasNextPage: pagedResult.hasNextPage,
        endCursor: pagedResult.endCursor,
        totalCount: pagedResult.totalCount,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error during asset fetch';
    return {
      ok: false,
      error: 'fetch_failed',
      message: msg,
    };
  }
}

/**
 * Fetches lightweight gallery thumbnails for the "Choose Starting Picture" picker.
 */
export async function fetchGalleryThumbnails(
  pageSize: number = 80,
  after?: string,
  mediaTypeFilter?: MediaTypeFilter
): Promise<Result<PaginatedAssets>> {
  try {
    let mediaTypeOption = [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video];
    if (mediaTypeFilter === 'photo') {
      mediaTypeOption = [MediaLibrary.MediaType.photo];
    } else if (mediaTypeFilter === 'video') {
      mediaTypeOption = [MediaLibrary.MediaType.video];
    }

    const pagedResult = await MediaLibrary.getAssetsAsync({
      first: pageSize,
      after: after || undefined,
      mediaType: mediaTypeOption,
      sortBy: [MediaLibrary.SortBy.creationTime],
    });

    const items: MediaItem[] = pagedResult.assets.map((asset) => ({
      id: asset.id,
      uri: asset.uri,
      mediaType: asset.mediaType === MediaLibrary.MediaType.video ? 'video' : 'photo',
      creationTime: asset.creationTime,
      duration: asset.duration,
      filename: asset.filename,
    }));

    return {
      ok: true,
      data: {
        assets: items,
        hasNextPage: pagedResult.hasNextPage,
        endCursor: pagedResult.endCursor,
        totalCount: pagedResult.totalCount,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error fetching thumbnails';
    return {
      ok: false,
      error: 'fetch_failed',
      message: msg,
    };
  }
}

/**
 * Triggers batch deletion of assets through native iOS/Android confirmation.
 * Chunks array into safe sizes to avoid native IPC memory limits.
 */
export async function deleteMediaAssetsBatch(
  assetIds: string[]
): Promise<Result<{ deletedCount: number }>> {
  if (!assetIds || assetIds.length === 0) {
    return {
      ok: true,
      data: { deletedCount: 0 },
    };
  }

  try {
    let deletedCount = 0;
    // Chunk deletions to prevent iOS system prompt hangs with hundreds of items
    for (let i = 0; i < assetIds.length; i += BATCH_DELETE_CHUNK_SIZE) {
      const chunk = assetIds.slice(i, i + BATCH_DELETE_CHUNK_SIZE);
      const success = await MediaLibrary.deleteAssetsAsync(chunk);
      if (!success) {
        return {
          ok: false,
          error: 'delete_failed',
          message: 'The native deletion was cancelled or could not be completed.',
        };
      }
      deletedCount += chunk.length;
    }

    return {
      ok: true,
      data: { deletedCount },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Batch deletion failed';
    return {
      ok: false,
      error: 'delete_failed',
      message: msg,
    };
  }
}
