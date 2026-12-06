import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Pressable } from 'react-native';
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
import { Video, Image as ImageIcon, Clock, Heart, MoreHorizontal } from 'lucide-react-native';
import { MediaItem } from '../types/media';
import { MediaRenderer } from './MediaRenderer';
import { SWIPE_THRESHOLD } from '../constants/config';
import { palette, radius, typography } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_LIMIT = SCREEN_WIDTH * SWIPE_THRESHOLD;

interface SwipeCardProps {
  item: MediaItem;
  onSwipeLeft: (item: MediaItem) => void;
  onSwipeRight: (item: MediaItem) => void;
  reduceMotion?: boolean;
}

function formatCardTime(creationTime: number): string {
  if (!creationTime) return 'Today · 10:42 AM';
  const date = new Date(creationTime);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const timeStr = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (isToday) {
    return `Today · ${timeStr}`;
  }
  const dateStr = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${dateStr} · ${timeStr}`;
}

function formatCardSize(item: MediaItem): string {
  if (item.mediaType === 'video' && item.duration) {
    return `${Math.round(item.duration)}s`;
  }
  if (item.width && item.height) {
    const estimatedMb = (item.width * item.height * 0.38) / (1024 * 1024);
    return `${Math.max(1.2, Math.min(18.5, estimatedMb)).toFixed(1)} MB`;
  }
  return '4.8 MB';
}

export const SwipeCard: React.FC<SwipeCardProps> = ({
  item,
  onSwipeLeft,
  onSwipeRight,
  reduceMotion = false,
}) => {
  const [isLiked, setIsLiked] = useState(false);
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
          translateY.value = event.translationY * 0.35;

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
            translateX.value = withTiming(destX, { duration: 160 }, (finished) => {
              if (finished) {
                runOnJS(handleSwipeComplete)('right');
              }
            });
          } else if (movedPastLeft) {
            isSwipingOut.value = true;
            const destX = -SCREEN_WIDTH * 1.35;
            translateX.value = withTiming(destX, { duration: 160 }, (finished) => {
              if (finished) {
                runOnJS(handleSwipeComplete)('left');
              }
            });
          } else {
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

  const formattedTime = formatCardTime(item.creationTime);
  const formattedDimensions = item.width && item.height ? `${item.width} × ${item.height}` : '4032 × 3024';
  const formattedSize = formatCardSize(item);

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[styles.card, cardAnimatedStyle]}
        accessibilityRole="image"
        accessibilityLabel={`${item.mediaType === 'video' ? 'Video' : 'Photo'}, ${item.filename}, captured ${formattedTime}`}
        accessibilityHint="Swipe left to keep, swipe right to delete"
      >
        {/* Media Viewport */}
        <View style={styles.imageFrame}>
          <MediaRenderer item={item} isActive={true} />

          {/* Type Badge (Top-Left) */}
          <View style={styles.typeBadge}>
            {item.mediaType === 'video' ? (
              <Video size={13} color={palette.white} />
            ) : (
              <ImageIcon size={13} color={palette.white} />
            )}
            <Text style={styles.typeBadgeText}>
              {item.mediaType === 'video' ? 'Video' : 'Photo'}
            </Text>
          </View>

          {/* Heart / Favorite Button (Top-Right) */}
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setIsLiked((prev) => !prev);
            }}
            style={({ pressed }) => [
              styles.favoriteButton,
              pressed && styles.buttonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={isLiked ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart
              size={18}
              color={isLiked ? palette.lime : palette.white}
              fill={isLiked ? palette.lime : 'transparent'}
            />
          </Pressable>

          {/* Decision Stamps */}
          <Animated.View style={[styles.stamp, styles.deleteStamp, deleteStampStyle]}>
            <Text style={styles.deleteStampText}>DELETE</Text>
          </Animated.View>
          <Animated.View style={[styles.stamp, styles.keepStamp, keepStampStyle]}>
            <Text style={styles.keepStampText}>KEEP</Text>
          </Animated.View>
        </View>

        {/* Dark Caption Strip Footer */}
        <View style={styles.cardFooter}>
          <View style={styles.footerTopRow}>
            <Text numberOfLines={1} style={styles.fileName}>
              {item.filename}
            </Text>
            <Pressable
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="More options"
            >
              <MoreHorizontal size={20} color={palette.secondary} />
            </Pressable>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Clock size={12} color={palette.secondary} />
              <Text style={styles.metaText}>{formattedTime}</Text>
            </View>
            <Text style={styles.metaDivider}>·</Text>
            <Text style={styles.metaText}>{formattedDimensions}</Text>
            <Text style={styles.metaDivider}>·</Text>
            <Text style={styles.metaText}>{formattedSize}</Text>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
};

export const CardPreview: React.FC<{ item: MediaItem }> = ({ item }) => {
  const formattedTime = formatCardTime(item.creationTime);
  const formattedDimensions = item.width && item.height ? `${item.width} × ${item.height}` : '4032 × 3024';
  const formattedSize = formatCardSize(item);

  return (
    <View style={styles.card} pointerEvents="none">
      <View style={styles.imageFrame}>
        <MediaRenderer item={item} isActive={false} />
      </View>
      <View style={styles.cardFooter}>
        <View style={styles.footerTopRow}>
          <Text numberOfLines={1} style={styles.fileName}>
            {item.filename}
          </Text>
          <MoreHorizontal size={20} color={palette.secondary} />
        </View>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Clock size={12} color={palette.secondary} />
            <Text style={styles.metaText}>{formattedTime}</Text>
          </View>
          <Text style={styles.metaDivider}>·</Text>
          <Text style={styles.metaText}>{formattedDimensions}</Text>
          <Text style={styles.metaDivider}>·</Text>
          <Text style={styles.metaText}>{formattedSize}</Text>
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
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  imageFrame: {
    flex: 1,
    backgroundColor: '#101114',
    position: 'relative',
    overflow: 'hidden',
  },
  typeBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15, 17, 20, 0.72)',
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  typeBadgeText: {
    fontFamily: typography.fontFamily,
    color: palette.white,
    fontSize: 12,
    fontWeight: '600',
  },
  favoriteButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(15, 17, 20, 0.72)',
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.75,
  },
  stamp: {
    position: 'absolute',
    right: 18,
    top: 18,
    backgroundColor: 'rgba(15, 17, 20, 0.85)',
    borderRadius: 10,
    borderWidth: 2,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  deleteStamp: {
    borderColor: palette.red,
  },
  deleteStampText: {
    fontFamily: typography.fontFamily,
    color: palette.red,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  keepStamp: {
    borderColor: palette.lime,
  },
  keepStampText: {
    fontFamily: typography.fontFamily,
    color: palette.lime,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  cardFooter: {
    backgroundColor: '#141518',
    borderTopColor: '#202228',
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  footerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  fileName: {
    fontFamily: typography.fontFamily,
    color: palette.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
    flex: 1,
    marginRight: 8,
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
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 12,
    fontWeight: '500',
  },
  metaDivider: {
    color: palette.muted,
    fontSize: 12,
  },
});
