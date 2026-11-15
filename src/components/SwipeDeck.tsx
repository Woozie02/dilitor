import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MediaItem } from '../types/media';
import { SwipeCard, CardPreview } from './SwipeCard';
import { useReduceMotion } from '../hooks/useReduceMotion';

interface SwipeDeckProps {
  queue: MediaItem[];
  onSwipeLeft: (item: MediaItem) => void;
  onSwipeRight: (item: MediaItem) => void;
}

export const SwipeDeck: React.FC<SwipeDeckProps> = ({
  queue,
  onSwipeLeft,
  onSwipeRight,
}) => {
  const reduceMotion = useReduceMotion();

  if (!queue || queue.length === 0) {
    return null;
  }

  // Top active card and background preview card
  const topCard = queue[0];
  const nextCard = queue.length > 1 ? queue[1] : null;

  return (
    <View style={styles.deckContainer}>
      {/* Background Card Preview (NO GestureDetector attached - resolves Bug 1) */}
      {nextCard && (
        <View style={[styles.cardWrapper, styles.backgroundCard]} key={`preview-${nextCard.id}`}>
          <CardPreview item={nextCard} />
        </View>
      )}

      {/* Active Foreground Card (Guaranteed fresh GestureDetector with enabled=true) */}
      {topCard && (
        <View style={[styles.cardWrapper, styles.foregroundCard]} key={`active-${topCard.id}`}>
          <SwipeCard
            item={topCard}
            onSwipeLeft={onSwipeLeft}
            onSwipeRight={onSwipeRight}
            reduceMotion={reduceMotion}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  deckContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  cardWrapper: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  foregroundCard: {
    zIndex: 2,
  },
  backgroundCard: {
    zIndex: 1,
    transform: [{ scale: 0.96 }, { translateY: 8 }],
    opacity: 0.88,
  },
});
