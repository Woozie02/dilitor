import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  Check,
  HelpCircle,
  SlidersHorizontal,
  LayoutGrid,
  ChevronDown,
  X,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { usePermissions } from '../hooks/usePermissions';
import { useMediaStore } from '../store/useMediaStore';
import { SwipeDeck } from '../components/SwipeDeck';
import { ControlBar } from '../components/ControlBar';
import { LimitedAccessBanner } from '../components/LimitedAccessBanner';
import { ErrorToast } from '../components/ErrorToast';
import { Brand, TrashPill, IconButton } from '../components/primitives';
import { TimeframeModal } from '../components/TimeframeModal';
import { StartPicturePickerModal } from '../components/StartPicturePickerModal';
import { palette, radius, typography } from '../constants/theme';
import { TimeframeFilter, MediaItem } from '../types/media';

export default function MainDeckScreen() {
  const { status, isLoading: isPermissionLoading, openSettings } = usePermissions();
  const {
    queue,
    trashQueue,
    keepIds,
    history,
    isLoading: isMediaLoading,
    error,
    timeframe,
    startPicture,
    loadInitialAssets,
    setTimeframe,
    setStartPicture,
    swipeLeftKeep,
    swipeRightDelete,
    undoLastSwipe,
    clearError,
  } = useMediaStore();

  const [isTimeframeModalVisible, setIsTimeframeModalVisible] = useState(false);
  const [isPhotoPickerVisible, setIsPhotoPickerVisible] = useState(false);

  // Guard permissions and redirect if undetermined/denied
  useEffect(() => {
    if (!isPermissionLoading) {
      if (status === 'undetermined') {
        router.replace('/onboarding');
      } else if (status === 'denied') {
        router.replace('/permission-denied');
      } else if (status === 'granted' || status === 'limited') {
        if (queue.length === 0) {
          loadInitialAssets();
        }
      }
    }
  }, [status, isPermissionLoading]);

  // Handle manual button presses from ControlBar
  const handleKeepCurrent = () => {
    if (queue.length > 0) {
      swipeLeftKeep(queue[0]);
    }
  };

  const handleDeleteCurrent = () => {
    if (queue.length > 0) {
      swipeRightDelete(queue[0]);
    }
  };

  if (isPermissionLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={palette.lime} />
      </View>
    );
  }

  const activeFilterLabel = timeframe?.label ?? 'Filter (All Time)';
  const activeStartLabel = startPicture
    ? `From: ${new Date(startPicture.creationTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
    : 'Choose by Gallery';

  const libraryTag = startPicture
    ? 'CUSTOM START'
    : timeframe?.label
    ? timeframe.label.toUpperCase()
    : 'SAMPLE LIBRARY';

  const totalPhotosCount = queue.length > 0 ? Math.max(queue.length, 6) : 0;
  const currentPhotoIndex = queue.length > 0 ? 1 : 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <Brand />
        <View style={styles.topActions}>
          <TrashPill count={trashQueue.length} onPress={() => router.push('/review')} />
          <IconButton
            label="Open onboarding guide"
            onPress={() => router.push('/onboarding')}
          >
            <HelpCircle size={18} color={palette.secondary} />
          </IconButton>
        </View>
      </View>

      {/* Heading Row */}
      <View style={styles.headingSection}>
        <View style={styles.headingRow}>
          <Text style={styles.heading}>Your photos</Text>
          <View style={styles.keptPill}>
            <Check size={14} color={palette.lime} strokeWidth={2.8} />
            <Text style={styles.keptValue}>{keepIds.size}</Text>
            <Text style={styles.keptLabel}>kept</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>Keep what matters. Clear the rest.</Text>
      </View>

      {/* Limited Permissions Warning Banner */}
      {(status === 'limited' || status === 'undetermined' || __DEV__) && (
        <LimitedAccessBanner onPressSettings={openSettings} />
      )}

      {/* Re-added Filter by Year/Month/Type & Choose by Gallery Bar */}
      <View style={styles.filterBar}>
        {/* Filter Button (Year, Month, Type) */}
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setIsTimeframeModalVisible(true);
          }}
          style={({ pressed }) => [
            styles.filterPill,
            timeframe && styles.filterPillActive,
            pressed && styles.pillPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Filter media: currently ${activeFilterLabel}`}
        >
          <SlidersHorizontal
            size={14}
            color={timeframe ? palette.lime : palette.secondary}
          />
          <Text
            style={[
              styles.filterPillText,
              timeframe && styles.filterPillTextActive,
            ]}
            numberOfLines={1}
          >
            {activeFilterLabel}
          </Text>
          <ChevronDown
            size={13}
            color={timeframe ? palette.lime : palette.secondary}
          />
        </Pressable>

        {/* Choose by Gallery Button */}
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setIsPhotoPickerVisible(true);
          }}
          style={({ pressed }) => [
            styles.galleryPill,
            startPicture && styles.galleryPillActive,
            pressed && styles.pillPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Choose starting point by gallery"
        >
          <LayoutGrid
            size={14}
            color={startPicture ? palette.lime : palette.secondary}
          />
          <Text
            style={[
              styles.galleryPillText,
              startPicture && styles.galleryPillTextActive,
            ]}
            numberOfLines={1}
          >
            {activeStartLabel}
          </Text>
          {startPicture && (
            <Pressable
              hitSlop={8}
              onPress={(e) => {
                e.stopPropagation();
                setStartPicture(null);
              }}
            >
              <X size={12} color={palette.lime} />
            </Pressable>
          )}
        </Pressable>
      </View>

      {/* Photo Counter and Library Strip */}
      <View style={styles.counterRow}>
        <Text style={styles.counterText}>
          Photo {currentPhotoIndex} of {totalPhotosCount}
        </Text>
        <Pressable
          onPress={() => setIsTimeframeModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`Change library filter: currently ${libraryTag}`}
          hitSlop={8}
        >
          <Text style={styles.libraryText}>{libraryTag}</Text>
        </Pressable>
      </View>

      {/* Main Deck Area */}
      <View style={styles.deckArea}>
        {isMediaLoading && queue.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={palette.secondary} />
            <Text style={styles.loadingText}>Loading your gallery...</Text>
          </View>
        ) : queue.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.completeIcon}>
              <Check size={24} color={palette.black} strokeWidth={2.6} />
            </View>
            <Text style={styles.emptyTitle}>You’re all caught up</Text>
            <Text style={styles.emptyDesc}>
              No unreviewed photos in this section. You can pick another starting photo or change filter.
            </Text>
          </View>
        ) : (
          <SwipeDeck
            queue={queue}
            onSwipeLeft={swipeLeftKeep}
            onSwipeRight={swipeRightDelete}
          />
        )}
      </View>

      {/* Centered Instruction Text */}
      <Text style={styles.instruction}>
        Swipe left to keep · swipe right to delete
      </Text>

      {/* Bottom Control Dock */}
      <ControlBar
        onKeep={handleKeepCurrent}
        onUndo={undoLastSwipe}
        onDelete={handleDeleteCurrent}
        canUndo={history.length > 0}
        disabled={queue.length === 0}
      />

      {/* Footnote */}
      <Text style={styles.bottomFootnote}>
        Preview only. No photos will be changed.
      </Text>

      {/* Timeframe & Media Type Filter Modal (Year, Month, Photo/Video) */}
      <TimeframeModal
        visible={isTimeframeModalVisible}
        selectedFilter={timeframe}
        onSelect={(filter: TimeframeFilter | null) => setTimeframe(filter)}
        onClose={() => setIsTimeframeModalVisible(false)}
      />

      {/* Gallery Grid Start Picture Picker Modal with iOS Fast Scroll Scrubber */}
      <StartPicturePickerModal
        visible={isPhotoPickerVisible}
        onSelectPicture={(item: MediaItem) => setStartPicture(item)}
        onClose={() => setIsPhotoPickerVisible(false)}
      />

      {/* Floating Error Toast */}
      <ErrorToast
        message={error}
        onDismiss={clearError}
        onRetry={() => {
          clearError();
          loadInitialAssets();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  center: {
    flex: 1,
    backgroundColor: palette.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headingSection: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  heading: {
    fontFamily: typography.fontFamily,
    color: palette.white,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 14,
    letterSpacing: -0.2,
  },
  keptPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1A1B20',
    borderColor: '#2A2D35',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  keptValue: {
    fontFamily: typography.fontFamily,
    color: palette.lime,
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  keptLabel: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  filterPill: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#16181D',
    borderColor: '#262831',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterPillActive: {
    borderColor: 'rgba(210, 248, 39, 0.4)',
    backgroundColor: 'rgba(210, 248, 39, 0.08)',
  },
  filterPillText: {
    flex: 1,
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  filterPillTextActive: {
    color: palette.lime,
    fontWeight: '700',
  },
  galleryPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#16181D',
    borderColor: '#262831',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  galleryPillActive: {
    borderColor: 'rgba(210, 248, 39, 0.4)',
    backgroundColor: 'rgba(210, 248, 39, 0.08)',
  },
  galleryPillText: {
    flex: 1,
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  galleryPillTextActive: {
    color: palette.lime,
    fontWeight: '700',
  },
  pillPressed: {
    opacity: 0.75,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  counterText: {
    fontFamily: typography.fontFamily,
    color: palette.white,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  libraryText: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  deckArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 13,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 36,
    gap: 8,
  },
  completeIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: palette.lime,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitle: {
    fontFamily: typography.fontFamily,
    color: palette.white,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyDesc: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  instruction: {
    fontFamily: typography.fontFamily,
    color: palette.muted,
    fontSize: 12,
    textAlign: 'center',
    marginVertical: 4,
  },
  bottomFootnote: {
    fontFamily: typography.fontFamily,
    color: palette.muted,
    fontSize: 11,
    textAlign: 'center',
    paddingBottom: 8,
  },
});
