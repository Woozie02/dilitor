import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Check, Calendar, HelpCircle, ChevronDown, Image as ImageIcon } from 'lucide-react-native';
import { usePermissions } from '../hooks/usePermissions';
import { useMediaStore } from '../store/useMediaStore';
import { SwipeDeck } from '../components/SwipeDeck';
import { ControlBar } from '../components/ControlBar';
import { LimitedAccessBanner } from '../components/LimitedAccessBanner';
import { ErrorToast } from '../components/ErrorToast';
import { Brand, TrashPill, IconButton } from '../components/primitives';
import { TimeframeModal } from '../components/TimeframeModal';
import { StartPicturePickerModal } from '../components/StartPicturePickerModal';
import { palette, radius } from '../constants/theme';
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
        // Load media if queue is empty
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
        <ActivityIndicator size="large" color={palette.green} />
      </View>
    );
  }

  const activeLabel = startPicture
    ? `From: ${new Date(startPicture.creationTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
    : timeframe?.label ?? 'All Time (Newest First)';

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
      <View style={styles.headingRow}>
        <View style={styles.headingCopy}>
          <Text style={styles.heading}>Your camera roll</Text>
          <Text style={styles.subtitle}>Review a few photos at a time.</Text>
        </View>
        <View style={styles.keptCount}>
          <Check size={14} color={palette.green} />
          <Text style={styles.keptValue}>{keepIds.size}</Text>
          <Text style={styles.keptLabel}>kept</Text>
        </View>
      </View>

      {/* Limited Permissions Warning Strip */}
      {status === 'limited' && (
        <LimitedAccessBanner onPressSettings={openSettings} />
      )}

      {/* Filter / Starting Point Controls Bar */}
      <View style={styles.filterBar}>
        {/* Timeframe Preset Pill */}
        <Pressable
          onPress={() => setIsTimeframeModalVisible(true)}
          style={({ pressed }) => [
            styles.filterPill,
            pressed && styles.pillPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Timeframe filter: ${activeLabel}. Tap to change.`}
        >
          <Calendar size={13} color={palette.green} />
          <Text style={styles.filterPillText} numberOfLines={1}>
            {activeLabel}
          </Text>
          <ChevronDown size={13} color={palette.muted} />
        </Pressable>

        {/* Choose Starting Photo Button */}
        <Pressable
          onPress={() => setIsPhotoPickerVisible(true)}
          style={({ pressed }) => [
            styles.pickPhotoPill,
            startPicture && styles.pickPhotoPillActive,
            pressed && styles.pillPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Pick exact photo to start from"
        >
          <ImageIcon size={13} color={startPicture ? palette.white : palette.text} />
          <Text
            style={[
              styles.pickPhotoPillText,
              startPicture && styles.pickPhotoPillTextActive,
            ]}
          >
            {startPicture ? 'Change Start' : 'Pick Photo'}
          </Text>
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
              <Check size={22} color={palette.green} />
            </View>
            <Text style={styles.emptyTitle}>You’re all caught up</Text>
            <Text style={styles.emptyDesc}>
              No unreviewed photos in this section. You can pick another starting photo or timeframe.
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

      {/* Timeframe Preset Modal */}
      <TimeframeModal
        visible={isTimeframeModalVisible}
        selectedFilter={timeframe}
        onSelect={(filter: TimeframeFilter | null) => setTimeframe(filter)}
        onClose={() => setIsTimeframeModalVisible(false)}
      />

      {/* Gallery Grid Start Picture Picker Modal */}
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
    paddingBottom: 10,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  headingCopy: {
    flex: 1,
    gap: 2,
  },
  heading: {
    color: palette.text,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  subtitle: {
    color: palette.secondary,
    fontSize: 13,
  },
  keptCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 12,
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  keptValue: {
    color: palette.text,
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  keptLabel: {
    color: palette.secondary,
    fontSize: 12,
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 8,
    gap: 8,
  },
  filterPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  filterPillText: {
    flex: 1,
    color: palette.text,
    fontSize: 12,
    fontWeight: '600',
  },
  pickPhotoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  pickPhotoPillActive: {
    backgroundColor: palette.green,
    borderColor: palette.green,
  },
  pickPhotoPillText: {
    color: palette.text,
    fontSize: 12,
    fontWeight: '600',
  },
  pickPhotoPillTextActive: {
    color: palette.white,
  },
  pillPressed: {
    opacity: 0.75,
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
    color: palette.secondary,
    fontSize: 13,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 36,
    gap: 8,
  },
  completeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: {
    color: palette.text,
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyDesc: {
    color: palette.secondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  instruction: {
    color: palette.muted,
    fontSize: 11,
    textAlign: 'center',
    marginVertical: 4,
  },
});
