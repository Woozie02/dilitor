import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';
import { Calendar, Check, X } from 'lucide-react-native';
import { palette, radius } from '../constants/theme';
import { TimeframeFilter } from '../types/media';

interface TimeframeModalProps {
  visible: boolean;
  selectedFilter: TimeframeFilter | null;
  onSelect: (filter: TimeframeFilter | null) => void;
  onClose: () => void;
}

const PRESET_FILTERS: { id: string; label: string; getRange: () => { createdAfter?: number; createdBefore?: number } }[] = [
  {
    id: 'all_time',
    label: 'All Time (Newest First)',
    getRange: () => ({}),
  },
  {
    id: 'early_2024',
    label: 'Early 2024 (Jan – Jun 2024)',
    getRange: () => ({
      createdAfter: new Date('2024-01-01T00:00:00Z').getTime(),
      createdBefore: new Date('2024-06-30T23:59:59Z').getTime(),
    }),
  },
  {
    id: 'late_2024',
    label: 'Late 2024 (Jul – Dec 2024)',
    getRange: () => ({
      createdAfter: new Date('2024-07-01T00:00:00Z').getTime(),
      createdBefore: new Date('2024-12-31T23:59:59Z').getTime(),
    }),
  },
  {
    id: 'year_2023',
    label: 'Full Year 2023',
    getRange: () => ({
      createdAfter: new Date('2023-01-01T00:00:00Z').getTime(),
      createdBefore: new Date('2023-12-31T23:59:59Z').getTime(),
    }),
  },
  {
    id: 'year_2022',
    label: 'Full Year 2022',
    getRange: () => ({
      createdAfter: new Date('2022-01-01T00:00:00Z').getTime(),
      createdBefore: new Date('2022-12-31T23:59:59Z').getTime(),
    }),
  },
  {
    id: 'older_2021',
    label: '2021 & Older (Oldest Archives)',
    getRange: () => ({
      createdBefore: new Date('2021-12-31T23:59:59Z').getTime(),
    }),
  },
];

export const TimeframeModal: React.FC<TimeframeModalProps> = ({
  visible,
  selectedFilter,
  onSelect,
  onClose,
}) => {
  const activeId = selectedFilter ? selectedFilter.id : 'all_time';

  const handlePick = (item: typeof PRESET_FILTERS[0]) => {
    if (item.id === 'all_time') {
      onSelect(null);
    } else {
      const range = item.getRange();
      onSelect({
        id: item.id,
        label: item.label,
        createdAfter: range.createdAfter,
        createdBefore: range.createdBefore,
      });
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* Sheet Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.titleRow}>
              <Calendar size={18} color={palette.text} />
              <Text style={styles.sheetTitle}>Choose Timeframe</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close timeframe selector"
            >
              <X size={18} color={palette.secondary} />
            </Pressable>
          </View>

          <Text style={styles.sheetSubtitle}>
            Target photos from a specific era without touching your recent memories.
          </Text>

          {/* Options List */}
          <ScrollView contentContainerStyle={styles.optionsList}>
            {PRESET_FILTERS.map((item) => {
              const isSelected = item.id === activeId;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => handlePick(item)}
                  style={[
                    styles.optionRow,
                    isSelected && styles.optionRowSelected,
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                >
                  <Text
                    style={[
                      styles.optionLabel,
                      isSelected && styles.optionLabelSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                  {isSelected && <Check size={18} color={palette.green} />}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(36, 37, 31, 0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: palette.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 36,
    maxHeight: '75%',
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
    marginBottom: 16,
  },
  optionsList: {
    gap: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: palette.canvasMuted,
    borderRadius: radius.panel,
    borderColor: palette.border,
    borderWidth: 1,
  },
  optionRowSelected: {
    backgroundColor: palette.greenSoft,
    borderColor: palette.green,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: palette.text,
  },
  optionLabelSelected: {
    color: palette.green,
    fontWeight: '700',
  },
});
