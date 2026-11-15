import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Video, Image as ImageIcon, Clock } from 'lucide-react-native';
import { MediaItem } from '../types/media';
import { MediaRenderer } from './MediaRenderer';
import { SWIPE_THRESHOLD } from '../constants/config';
import { palette, radius } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_LIMIT = SCREEN_WIDTH * SWIPE_THRESHOLD;

interface SwipeCardProps {
  item: MediaItem;
  onSwipeLeft: (item: MediaItem) => void;
  onSwipeRight: (item: MediaItem) => void;
  reduceMotion?: boolean;
}

export const SwipeCard: React.FC<SwipeCardProps> = ({
  item,
  onSwipeLeft,
  onSwipeRight,
  reduceMotion = false,
}) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const hasTriggeredHaptic = useSharedValue(false);
  const isSwipingOut = useSharedValue(false);

  const triggerHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSwipeComplete = (direction: 'left' | 'right') => {
    if (direction === 'left') {
      onSwipeLeft(item);
    } else {
      onSwipeRight(item);
    }
  };

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .onUpdate((event) => {
          if (isSwipingOut.value) return;
          translateX.value = event.translationX;
          translateY.value = event.translationY * 0.35; // Damp vertical movement

          // Tactile haptic feedback when crossing threshold
          const pastThreshold = Math.abs(event.translationX) > SWIPE_LIMIT;
          if (pastThreshold && !hasTriggeredHaptic.value) {
            hasTriggeredHaptic.value = true;
            runOnJS(triggerHaptic)();
          } else if (!pastThreshold && hasTriggeredHaptic.value) {
            hasTriggeredHaptic.value = false;
          }
        })
        .onEnd((event) => {
          if (isSwipingOut.value) return;

          const flingVelocity = event.velocityX;
          const movedPastRight =
            translateX.value > SWIPE_LIMIT || flingVelocity > 700;
          const movedPastLeft =
            translateX.value < -SWIPE_LIMIT || flingVelocity < -700;

          if (movedPastRight) {
            isSwipingOut.value = true;
            const destX = SCREEN_WIDTH * 1.35;
            // Snappy exit transition (160ms) ensures instant deck turnover
            translateX.value = withTiming(destX, { duration: 160 }, (finished) => {
              if (finished) {
                runOnJS(handleSwipeComplete)('right');
              }
            });
          } else if (movedPastLeft) {
            isSwipingOut.value = true;
            const destX = -SCREEN_WIDTH * 1.35;
            // Snappy exit transition (160ms) ensures instant deck turnover
            translateX.value = withTiming(destX, { duration: 160 }, (finished) => {
              if (finished) {
                runOnJS(handleSwipeComplete)('left');
              }
            });
          } else {
            // Quick spring snapback to center
            hasTriggeredHaptic.value = false;
            translateX.value = withTiming(0, { duration: 140 });
            translateY.value = withTiming(0, { duration: 140 });
          }
        }),
    [item.id]
  );

  const cardAnimatedStyle = useAnimatedStyle(() => {
    const rotation = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-10, 0, 10],
      Extrapolation.CLAMP
    );

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotateZ: `${rotation}deg` },
      ],
    };
  });

  // Keep Stamp (Left swipe)
  const keepStampStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-SWIPE_LIMIT, 0],
      [1, 0],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  // Delete Stamp (Right swipe)
  const deleteStampStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, SWIPE_LIMIT],
      [0, 1],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  const formattedDate = new Date(item.creationTime).toLocaleDateString(
    undefined,
    { month: 'short', day: 'numeric', year: 'numeric' }
  );

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[styles.card, cardAnimatedStyle]}
        accessibilityRole="image"
        accessibilityLabel={`${item.mediaType === 'video' ? 'Video' : 'Photo'}, ${item.filename}, captured on ${formattedDate}`}
        accessibilityHint="Swipe left to keep, swipe right to delete"
      >
        {/* Media Viewport */}
        <View style={styles.imageFrame}>
          <MediaRenderer item={item} isActive={true} />

          {/* Type Badge */}
          <View style={styles.typeBadge}>
            {item.mediaType === 'video' ? (
              <Video size={12} color={palette.text} />
            ) : (
              <ImageIcon size={12} color={palette.text} />
            )}
            <Text style={styles.typeBadgeText}>
              {item.mediaType === 'video' ? 'Video' : 'Photo'}
            </Text>
          </View>

          {/* Decision Stamps */}
          <Animated.View style={[styles.stamp, styles.deleteStamp, deleteStampStyle]}>
            <Text style={styles.deleteStampText}>DELETE</Text>
          </Animated.View>
          <Animated.View style={[styles.stamp, styles.keepStamp, keepStampStyle]}>
            <Text style={styles.keepStampText}>KEEP</Text>
          </Animated.View>
        </View>

        {/* White Caption Strip Footer (Manus Editorial Spec) */}
        <View style={styles.cardFooter}>
          <Text numberOfLines={1} style={styles.fileName}>
            {item.filename}
          </Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Clock size={12} color={palette.muted} />
              <Text style={styles.metaText}>{formattedDate}</Text>
            </View>
            {item.width && item.height ? (
              <>
                <Text style={styles.metaDivider}>·</Text>
                <Text style={styles.metaText}>
                  {item.width} × {item.height}
                </Text>
              </>
            ) : null}
            {item.duration ? (
              <>
                <Text style={styles.metaDivider}>·</Text>
                <Text style={styles.metaText}>{Math.round(item.duration)}s</Text>
              </>
            ) : null}
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
};

export const CardPreview: React.FC<{ item: MediaItem }> = ({ item }) => {
  const formattedDate = new Date(item.creationTime).toLocaleDateString(
    undefined,
    { month: 'short', day: 'numeric', year: 'numeric' }
  );

  return (
    <View style={styles.card} pointerEvents="none">
      <View style={styles.imageFrame}>
        <MediaRenderer item={item} isActive={false} />
      </View>
      <View style={styles.cardFooter}>
        <Text numberOfLines={1} style={styles.fileName}>
          {item.filename}
        </Text>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Clock size={12} color={palette.muted} />
            <Text style={styles.metaText}>{formattedDate}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: '100%',
    borderRadius: radius.card,
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  imageFrame: {
    flex: 1,
    backgroundColor: palette.canvasMuted,
    position: 'relative',
    overflow: 'hidden',
  },
  typeBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(30, 30, 28, 0.1)',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  typeBadgeText: {
    color: palette.text,
    fontSize: 11,
    fontWeight: '600',
  },
  stamp: {
    position: 'absolute',
    right: 14,
    top: 14,
    backgroundColor: palette.white,
    borderRadius: 8,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  deleteStamp: {
    borderColor: palette.red,
  },
  deleteStampText: {
    color: palette.red,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  keepStamp: {
    borderColor: palette.green,
  },
  keepStampText: {
    color: palette.green,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cardFooter: {
    backgroundColor: palette.white,
    borderTopColor: palette.border,
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  fileName: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    color: palette.secondary,
    fontSize: 11,
    fontWeight: '500',
  },
  metaDivider: {
    color: palette.muted,
    fontSize: 11,
  },
});
