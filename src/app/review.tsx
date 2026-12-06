import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { ArrowLeft, Trash2, Check, Info, Play } from 'lucide-react-native';
import { useMediaStore } from '../store/useMediaStore';
import { MediaItem } from '../types/media';
import { palette, typography } from '../constants/theme';
import { IconButton, PrimaryButton } from '../components/primitives';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const SPACING = 8;
const ITEM_SIZE = (SCREEN_WIDTH - 40 - SPACING * (COLUMN_COUNT - 1)) / COLUMN_COUNT;

export default function ReviewModal() {
  const { trashQueue, commitDeletions, removeFromTrash } = useMediaStore();
  const [deselectedIds, setDeselectedIds] = useState<Set<string>>(new Set());
  const [isCommitting, setIsCommitting] = useState<boolean>(false);

  const toggleSelect = (id: string) => {
    setDeselectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectedCount = trashQueue.length - deselectedIds.size;

  const handleCommit = async () => {
    if (selectedCount === 0) return;

    // Filter out deselected items before committing
    if (deselectedIds.size > 0) {
      deselectedIds.forEach((id) => {
        removeFromTrash(id);
      });
    }

    setIsCommitting(true);
    const success = await commitDeletions();
    setIsCommitting(false);

    if (success) {
      router.back();
    }
  };

  const renderItem = ({ item }: { item: MediaItem }) => {
    const isExcluded = deselectedIds.has(item.id);

    return (
      <Pressable
        onPress={() => toggleSelect(item.id)}
        style={[styles.tile, isExcluded && styles.tileDeselected]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: !isExcluded }}
        accessibilityLabel={`${item.filename}, ${isExcluded ? 'deselected' : 'staged for deletion'}`}
      >
        <Image
          source={{ uri: item.uri }}
          style={styles.thumbnail}
          contentFit="cover"
          cachePolicy="memory-disk"
        />

        {isExcluded && <View pointerEvents="none" style={styles.dimmer} />}

        {/* Selection indicator badge */}
        <View
          style={[
            styles.selectionBadge,
            isExcluded ? styles.unselectedBadge : styles.selectedBadge,
          ]}
        >
          {!isExcluded && <Check size={12} color={palette.white} />}
        </View>

        {item.mediaType === 'video' && (
          <View style={styles.videoBadge}>
            <Play size={10} color={palette.white} fill={palette.white} />
            {item.duration ? (
              <Text style={styles.videoDuration}>{Math.round(item.duration)}s</Text>
            ) : null}
          </View>
        )}

        <View style={styles.tileFooter}>
          <Text numberOfLines={1} style={styles.tileName}>
            {item.filename}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <IconButton label="Back to deck" onPress={() => router.back()}>
            <ArrowLeft size={18} color={palette.secondary} />
          </IconButton>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Review Trash</Text>
            <Text style={styles.headerSubtitle}>
              {selectedCount} of {trashQueue.length} selected
            </Text>
          </View>
          <View style={{ width: 44 }} />
        </View>

        {/* 30-Day Recovery Safety Strip */}
        <View style={styles.safetyStrip}>
          <Info size={14} color={palette.secondary} />
          <Text style={styles.safetyText}>
            In the real app, removed items stay in Recently Deleted for 30 days.
          </Text>
        </View>

        {/* Grid or Empty state */}
        {trashQueue.length === 0 ? (
          <View style={styles.noItems}>
            <View style={styles.noItemsIcon}>
              <Check size={20} color={palette.green} />
            </View>
            <Text style={styles.noItemsTitle}>Nothing to review</Text>
            <Text style={styles.noItemsText}>Your set-aside list is empty.</Text>
          </View>
        ) : (
          <FlatList
            data={trashQueue}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            numColumns={COLUMN_COUNT}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* Bottom Commit Action Bar */}
        {trashQueue.length > 0 && (
          <View style={styles.bottomBar}>
            <PrimaryButton
              title={
                isCommitting
                  ? 'Deleting...'
                  : `Delete ${selectedCount} ${selectedCount === 1 ? 'Item' : 'Items'}`
              }
              tone="red"
              icon={<Trash2 size={16} color={palette.red} />}
              onPress={handleCommit}
              disabled={selectedCount === 0 || isCommitting}
              accessibilityLabel={`Delete ${selectedCount} staged photos`}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  headerCenter: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    fontFamily: typography.fontFamily,
    color: palette.text,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 12,
  },
  safetyStrip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  safetyText: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
  listContent: {
    paddingBottom: 16,
  },
  tile: {
    width: ITEM_SIZE,
    height: ITEM_SIZE * 1.25,
    marginRight: SPACING,
    marginBottom: SPACING,
    backgroundColor: palette.surface,
    borderColor: palette.red,
    borderRadius: 10,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  tileDeselected: {
    borderColor: palette.border,
  },
  thumbnail: {
    width: '100%',
    flex: 1,
  },
  dimmer: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  selectionBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedBadge: {
    backgroundColor: palette.red,
    borderColor: palette.white,
    borderWidth: 1.5,
  },
  unselectedBadge: {
    backgroundColor: 'rgba(26, 27, 32, 0.9)',
    borderColor: 'rgba(255, 255, 255, 0.35)',
    borderWidth: 1,
  },
  videoBadge: {
    position: 'absolute',
    bottom: 26,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(20, 22, 26, 0.8)',
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  videoDuration: {
    fontFamily: typography.fontFamily,
    color: palette.white,
    fontSize: 9,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  tileFooter: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    backgroundColor: palette.surface,
  },
  tileName: {
    fontFamily: typography.fontFamily,
    color: palette.text,
    fontSize: 10,
    fontWeight: '600',
  },
  bottomBar: {
    borderTopColor: palette.border,
    borderTopWidth: 1,
    paddingTop: 12,
  },
  noItems: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 260,
  },
  noItemsIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.limeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  noItemsTitle: {
    fontFamily: typography.fontFamily,
    color: palette.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  noItemsText: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 13,
  },
});
