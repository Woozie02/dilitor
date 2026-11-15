import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  FlatList,
  Dimensions,
  ActivityIndicator,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Image } from 'expo-image';
import { X, Image as ImageIcon, Video, Calendar } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { palette, radius } from '../constants/theme';
import { MediaItem } from '../types/media';
import { fetchGalleryThumbnails } from '../services/mediaLibrary';

interface StartPicturePickerModalProps {
  visible: boolean;
  onSelectPicture: (item: MediaItem) => void;
  onClose: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COLUMN_COUNT = 4;
const SPACING = 3;
const TILE_SIZE = (SCREEN_WIDTH - 44 - SPACING * (COLUMN_COUNT - 1)) / COLUMN_COUNT;

export const StartPicturePickerModal: React.FC<StartPicturePickerModalProps> = ({
  visible,
  onSelectPicture,
  onClose,
}) => {
  const [thumbnails, setThumbnails] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [endCursor, setEndCursor] = useState<string | undefined>(undefined);
  const [hasNextPage, setHasNextPage] = useState(true);

  // Timeline indicator states
  const [currentDateLabel, setCurrentDateLabel] = useState<string>('');
  const [isScrubbing, setIsScrubbing] = useState<boolean>(false);
  const hideIndicatorTimer = useRef<any>(null);
  const flatListRef = useRef<FlatList>(null);

  const loadThumbnails = async (cursor?: string) => {
    if (isLoading) return;
    setIsLoading(true);
    const res = await fetchGalleryThumbnails(80, cursor);
    if (res.ok) {
      if (cursor) {
        setThumbnails((prev) => {
          const existing = new Set(prev.map((p) => p.id));
          const fresh = res.data.assets.filter((a) => !existing.has(a.id));
          return [...prev, ...fresh];
        });
      } else {
        // Deduplicate initial batch
        const seen = new Set<string>();
        const unique = res.data.assets.filter((a) => {
          if (seen.has(a.id)) return false;
          seen.add(a.id);
          return true;
        });
        setThumbnails(unique);
        if (unique.length > 0) {
          formatDateAtItem(unique[0]);
        }
      }
      setEndCursor(res.data.endCursor);
      setHasNextPage(res.data.hasNextPage);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    if (visible && thumbnails.length === 0) {
      loadThumbnails();
    }
  }, [visible]);

  const formatDateAtItem = (item: MediaItem) => {
    const d = new Date(item.creationTime);
    const month = d.toLocaleDateString(undefined, { month: 'short' });
    const year = d.getFullYear();
    const label = `${month} ${year}`;
    if (label !== currentDateLabel) {
      setCurrentDateLabel(label);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = e.nativeEvent.contentOffset.y;
    const rowHeight = TILE_SIZE + SPACING;
    const approxRow = Math.max(0, Math.floor(offsetY / rowHeight));
    const approxIndex = approxRow * COLUMN_COUNT;

    if (thumbnails[approxIndex]) {
      formatDateAtItem(thumbnails[approxIndex]);
    }

    setIsScrubbing(true);
    if (hideIndicatorTimer.current) {
      clearTimeout(hideIndicatorTimer.current);
    }
    hideIndicatorTimer.current = setTimeout(() => {
      setIsScrubbing(false);
    }, 1200);
  };

  const handleSelect = (item: MediaItem) => {
    onSelectPicture(item);
    onClose();
  };

  const renderThumbnail = ({ item }: { item: MediaItem }) => {
    return (
      <Pressable
        onPress={() => handleSelect(item)}
        style={styles.tile}
        accessibilityRole="button"
        accessibilityLabel={`Start from photo taken on ${new Date(item.creationTime).toLocaleDateString()}`}
      >
        <Image
          source={{ uri: item.uri }}
          style={styles.thumbnailImage}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
        {item.mediaType === 'video' && (
          <View style={styles.videoBadge}>
            <Video size={10} color={palette.white} />
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.titleRow}>
              <ImageIcon size={18} color={palette.text} />
              <Text style={styles.sheetTitle}>Choose Starting Photo</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close photo picker"
            >
              <X size={18} color={palette.secondary} />
            </Pressable>
          </View>

          <Text style={styles.sheetSubtitle}>
            Scroll through your gallery. Tap any photo to start swiping backward from that exact point in time!
          </Text>

          {/* Grid View & Floating Timeline Badge */}
          <View style={styles.gridWrapper}>
            {isLoading && thumbnails.length === 0 ? (
              <View style={styles.loadingCenter}>
                <ActivityIndicator color={palette.green} size="small" />
                <Text style={styles.loadingText}>Loading your gallery...</Text>
              </View>
            ) : (
              <>
                <FlatList
                  ref={flatListRef}
                  data={thumbnails}
                  keyExtractor={(item, index) => `${item.id}-${index}`}
                  renderItem={renderThumbnail}
                  numColumns={COLUMN_COUNT}
                  contentContainerStyle={styles.gridContainer}
                  onScroll={handleScroll}
                  scrollEventThrottle={16}
                  onEndReached={() => {
                    if (hasNextPage && !isLoading && endCursor) {
                      loadThumbnails(endCursor);
                    }
                  }}
                  onEndReachedThreshold={0.5}
                  showsVerticalScrollIndicator={true}
                />

                {/* Floating Timeline Indicator Pill (Like iOS Photos) */}
                {(isScrubbing || currentDateLabel) && (
                  <View
                    style={[
                      styles.timelineFloatingBadge,
                      !isScrubbing && styles.timelineBadgeFaded,
                    ]}
                    pointerEvents="none"
                  >
                    <Calendar size={13} color={palette.white} />
                    <Text style={styles.timelineFloatingText}>{currentDateLabel}</Text>
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(36, 37, 31, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: palette.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 18,
    paddingHorizontal: 16,
    paddingBottom: 28,
    height: '84%',
    borderColor: palette.border,
    borderWidth: 1,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: palette.text,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.canvasMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSubtitle: {
    fontSize: 13,
    color: palette.secondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  gridWrapper: {
    flex: 1,
    position: 'relative',
  },
  gridContainer: {
    paddingBottom: 24,
    paddingRight: 6,
  },
  tile: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    marginRight: SPACING,
    marginBottom: SPACING,
    backgroundColor: palette.canvasMuted,
    borderRadius: 6,
    overflow: 'hidden',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  videoBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(25, 26, 24, 0.7)',
    borderRadius: 4,
    padding: 3,
  },
  loadingCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  loadingText: {
    color: palette.secondary,
    fontSize: 13,
  },
  /* iOS Photos Timeline Floating Pill */
  timelineFloatingBadge: {
    position: 'absolute',
    right: 14,
    top: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(36, 37, 31, 0.88)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  timelineBadgeFaded: {
    opacity: 0,
  },
  timelineFloatingText: {
    color: palette.white,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
