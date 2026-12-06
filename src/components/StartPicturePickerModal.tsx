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
  PanResponder,
} from 'react-native';
import { Image } from 'expo-image';
import { X, Image as ImageIcon, Video, Calendar, Layers } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { palette, radius, typography } from '../constants/theme';
import { MediaItem, MediaTypeFilter } from '../types/media';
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
  const [typeFilter, setTypeFilter] = useState<MediaTypeFilter>('all');

  // Timeline indicator states
  const [currentDateLabel, setCurrentDateLabel] = useState<string>('');
  const [isScrubbing, setIsScrubbing] = useState<boolean>(false);
  const [isDraggingScrubber, setIsDraggingScrubber] = useState<boolean>(false);
  const [trackHeight, setTrackHeight] = useState<number>(0);
  const [scrubberY, setScrubberY] = useState<number>(20);

  const hideIndicatorTimer = useRef<any>(null);
  const flatListRef = useRef<FlatList>(null);
  const lastMonthLabel = useRef<string>('');

  const formatDateAtItem = (item: MediaItem) => {
    const d = new Date(item.creationTime);
    const month = d.toLocaleDateString(undefined, { month: 'short' });
    const year = d.getFullYear();
    const label = `${month} ${year}`;
    if (label !== lastMonthLabel.current) {
      lastMonthLabel.current = label;
      setCurrentDateLabel(label);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const loadThumbnails = async (cursor?: string, filter: MediaTypeFilter = typeFilter) => {
    if (isLoading) return;
    setIsLoading(true);
    const res = await fetchGalleryThumbnails(80, cursor, filter);
    if (res.ok) {
      if (cursor) {
        setThumbnails((prev) => {
          const existing = new Set(prev.map((p) => p.id));
          const fresh = res.data.assets.filter((a) => !existing.has(a.id));
          return [...prev, ...fresh];
        });
      } else {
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
    if (visible) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadThumbnails(undefined, typeFilter);
    }
  }, [visible, typeFilter]);

  // Fast-scrolling by dragging finger vertically along the scrubber rail
  const updateScrollFromTouchY = (touchY: number) => {
    if (trackHeight <= 0 || thumbnails.length === 0) return;
    const clampedY = Math.max(0, Math.min(touchY, trackHeight));
    const ratio = clampedY / trackHeight;

    // Position the floating bubble next to the finger
    setScrubberY(Math.max(10, Math.min(trackHeight - 44, clampedY - 20)));

    const targetIndex = Math.min(
      thumbnails.length - 1,
      Math.max(0, Math.floor(ratio * (thumbnails.length - 1)))
    );

    if (thumbnails[targetIndex]) {
      formatDateAtItem(thumbnails[targetIndex]);
    }

    const rowHeight = TILE_SIZE + SPACING;
    const totalRows = Math.ceil(thumbnails.length / COLUMN_COUNT);
    const maxOffset = Math.max(0, totalRows * rowHeight - trackHeight);
    const targetOffset = ratio * maxOffset;

    flatListRef.current?.scrollToOffset({ offset: targetOffset, animated: false });
  };

  const updateScrollRef = useRef<(y: number) => void>(() => {});
  useEffect(() => {
    updateScrollRef.current = updateScrollFromTouchY;
  });

  // PanResponder to handle touching and dragging the side scrubber rail
  // eslint-disable-next-line react-hooks/refs
  const [scrubberPanResponder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        setIsDraggingScrubber(true);
        setIsScrubbing(true);
        if (hideIndicatorTimer.current) clearTimeout(hideIndicatorTimer.current);
        updateScrollRef.current(evt.nativeEvent.locationY);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      },
      onPanResponderMove: (evt) => {
        updateScrollRef.current(evt.nativeEvent.locationY);
      },
      onPanResponderRelease: () => {
        setIsDraggingScrubber(false);
        if (hideIndicatorTimer.current) clearTimeout(hideIndicatorTimer.current);
        hideIndicatorTimer.current = setTimeout(() => {
          setIsScrubbing(false);
        }, 1200);
      },
      onPanResponderTerminate: () => {
        setIsDraggingScrubber(false);
        setIsScrubbing(false);
      },
    })
  );

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isDraggingScrubber) return;

    const offsetY = e.nativeEvent.contentOffset.y;
    const contentHeight = e.nativeEvent.contentSize.height;
    const layoutHeight = e.nativeEvent.layoutMeasurement.height;

    const maxScroll = Math.max(1, contentHeight - layoutHeight);
    const scrollRatio = Math.max(0, Math.min(1, offsetY / maxScroll));

    if (trackHeight > 0) {
      setScrubberY(Math.max(10, Math.min(trackHeight - 44, scrollRatio * (trackHeight - 44))));
    }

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
              <ImageIcon size={18} color={palette.lime} />
              <Text style={styles.sheetTitle}>Choose by Gallery</Text>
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

          {/* Type Filter Tabs */}
          <View style={styles.typeFilterRow}>
            <Pressable
              onPress={() => setTypeFilter('all')}
              style={[
                styles.typeFilterChip,
                typeFilter === 'all' && styles.typeFilterChipActive,
              ]}
            >
              <Layers size={13} color={typeFilter === 'all' ? palette.lime : palette.secondary} />
              <Text
                style={[
                  styles.typeFilterText,
                  typeFilter === 'all' && styles.typeFilterTextActive,
                ]}
              >
                All
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setTypeFilter('photo')}
              style={[
                styles.typeFilterChip,
                typeFilter === 'photo' && styles.typeFilterChipActive,
              ]}
            >
              <ImageIcon size={13} color={typeFilter === 'photo' ? palette.lime : palette.secondary} />
              <Text
                style={[
                  styles.typeFilterText,
                  typeFilter === 'photo' && styles.typeFilterTextActive,
                ]}
              >
                Photos
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setTypeFilter('video')}
              style={[
                styles.typeFilterChip,
                typeFilter === 'video' && styles.typeFilterChipActive,
              ]}
            >
              <Video size={13} color={typeFilter === 'video' ? palette.lime : palette.secondary} />
              <Text
                style={[
                  styles.typeFilterText,
                  typeFilter === 'video' && styles.typeFilterTextActive,
                ]}
              >
                Videos
              </Text>
            </Pressable>
          </View>

          <Text style={styles.sheetSubtitle}>
            Drag the month-year on the right to fast-scroll. Tap any photo to start swiping from that point!
          </Text>

          {/* Grid View & Interactive Scrubber Rail */}
          <View
            style={styles.gridWrapper}
            onLayout={(e) => setTrackHeight(e.nativeEvent.layout.height)}
          >
            {isLoading && thumbnails.length === 0 ? (
              <View style={styles.loadingCenter}>
                <ActivityIndicator color={palette.lime} size="small" />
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
                      loadThumbnails(endCursor, typeFilter);
                    }
                  }}
                  onEndReachedThreshold={0.5}
                  showsVerticalScrollIndicator={false}
                />

                {/* iOS Gallery Side Scrubber Track */}
                <View
                  style={styles.scrubberRail}
                  {...scrubberPanResponder.panHandlers}
                >
                  {/* Subtle track thumb indicator */}
                  <View
                    style={[
                      styles.scrubberThumb,
                      { top: scrubberY },
                      isDraggingScrubber && styles.scrubberThumbActive,
                    ]}
                  />
                </View>

                {/* Floating Month-Year Scrubber Bubble (Like native iOS Photos) */}
                {(isScrubbing || isDraggingScrubber) && currentDateLabel ? (
                  <View
                    style={[
                      styles.timelineFloatingBadge,
                      { top: scrubberY },
                      isDraggingScrubber && styles.timelineFloatingBadgeDragging,
                    ]}
                    pointerEvents="none"
                  >
                    <Calendar size={13} color={palette.lime} />
                    <Text style={styles.timelineFloatingText}>{currentDateLabel}</Text>
                  </View>
                ) : null}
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
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: palette.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 18,
    paddingHorizontal: 16,
    paddingBottom: 28,
    height: '86%',
    borderColor: palette.border,
    borderWidth: 1,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sheetTitle: {
    fontFamily: typography.fontFamily,
    fontSize: 18,
    fontWeight: '700',
    color: palette.text,
    letterSpacing: -0.3,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1B1D22',
    borderColor: '#2A2D35',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeFilterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  typeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#1B1D22',
    borderColor: '#2A2D35',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  typeFilterChipActive: {
    backgroundColor: 'rgba(210, 248, 39, 0.12)',
    borderColor: palette.lime,
  },
  typeFilterText: {
    fontFamily: typography.fontFamily,
    fontSize: 12,
    fontWeight: '600',
    color: palette.secondary,
  },
  typeFilterTextActive: {
    color: palette.lime,
    fontWeight: '700',
  },
  sheetSubtitle: {
    fontFamily: typography.fontFamily,
    fontSize: 12,
    color: palette.secondary,
    lineHeight: 16,
    marginBottom: 10,
  },
  gridWrapper: {
    flex: 1,
    position: 'relative',
  },
  gridContainer: {
    paddingBottom: 24,
    paddingRight: 16,
  },
  tile: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    marginRight: SPACING,
    marginBottom: SPACING,
    backgroundColor: '#101114',
    borderRadius: 8,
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
    backgroundColor: 'rgba(15, 17, 20, 0.8)',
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
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 13,
  },
  /* iOS Scrubber Side Touch Track */
  scrubberRail: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 28,
    alignItems: 'center',
    zIndex: 10,
  },
  scrubberThumb: {
    position: 'absolute',
    right: 2,
    width: 4,
    height: 36,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  scrubberThumbActive: {
    backgroundColor: palette.lime,
    width: 6,
    borderRadius: 3,
  },
  /* iOS Photos Timeline Floating Pill */
  timelineFloatingBadge: {
    position: 'absolute',
    right: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(22, 24, 29, 0.95)',
    borderColor: 'rgba(210, 248, 39, 0.4)',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 20,
  },
  timelineFloatingBadgeDragging: {
    transform: [{ scale: 1.06 }],
    borderColor: palette.lime,
  },
  timelineFloatingText: {
    fontFamily: typography.fontFamily,
    color: palette.white,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
