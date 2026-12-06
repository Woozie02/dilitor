import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';
import { SlidersHorizontal, Image as ImageIcon, Video, Layers, X, RotateCcw } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { palette, radius, typography } from '../constants/theme';
import { TimeframeFilter, MediaTypeFilter } from '../types/media';

interface TimeframeModalProps {
  visible: boolean;
  selectedFilter: TimeframeFilter | null;
  onSelect: (filter: TimeframeFilter | null) => void;
  onClose: () => void;
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = [
  CURRENT_YEAR,
  CURRENT_YEAR - 1,
  CURRENT_YEAR - 2,
  CURRENT_YEAR - 3,
  CURRENT_YEAR - 4,
  CURRENT_YEAR - 5,
];

function buildFilter(
  year: number | null,
  month: number | null,
  mediaType: MediaTypeFilter
): TimeframeFilter | null {
  if (year === null && month === null && mediaType === 'all') {
    return null;
  }

  let createdAfter: number | undefined;
  let createdBefore: number | undefined;

  const targetYear = year ?? CURRENT_YEAR;

  if (month !== null && year !== null) {
    createdAfter = new Date(year, month, 1, 0, 0, 0, 0).getTime();
    createdBefore = new Date(year, month + 1, 0, 23, 59, 59, 999).getTime();
  } else if (year !== null) {
    createdAfter = new Date(year, 0, 1, 0, 0, 0, 0).getTime();
    createdBefore = new Date(year, 11, 31, 23, 59, 59, 999).getTime();
  } else if (month !== null) {
    createdAfter = new Date(targetYear, month, 1, 0, 0, 0, 0).getTime();
    createdBefore = new Date(targetYear, month + 1, 0, 23, 59, 59, 999).getTime();
  }

  const parts: string[] = [];
  if (year !== null) parts.push(String(year));
  if (month !== null) parts.push(MONTHS[month]);
  if (mediaType === 'photo') parts.push('Photos');
  if (mediaType === 'video') parts.push('Videos');

  const label = parts.length > 0 ? parts.join(' · ') : 'All Time';

  return {
    id: `filter_${year ?? 'all'}_${month ?? 'all'}_${mediaType}`,
    label,
    year,
    month,
    mediaType,
    createdAfter,
    createdBefore,
  };
}

export const TimeframeModal: React.FC<TimeframeModalProps> = ({
  visible,
  selectedFilter,
  onSelect,
  onClose,
}) => {
  const [selectedType, setSelectedType] = useState<MediaTypeFilter>('all');
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  // Sync state when opening
  useEffect(() => {
    if (visible) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedType(selectedFilter?.mediaType ?? 'all');
      setSelectedYear(selectedFilter?.year ?? null);
      setSelectedMonth(selectedFilter?.month ?? null);
    }
  }, [visible, selectedFilter]);

  const handleApply = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const filter = buildFilter(selectedYear, selectedMonth, selectedType);
    onSelect(filter);
    onClose();
  };

  const handleReset = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedType('all');
    setSelectedYear(null);
    setSelectedMonth(null);
    onSelect(null);
    onClose();
  };

  const handleSelectPreset = (preset: 'all' | 'this_month' | 'last_6m' | 'this_year' | 'last_year') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const now = new Date();
    if (preset === 'all') {
      setSelectedYear(null);
      setSelectedMonth(null);
    } else if (preset === 'this_month') {
      setSelectedYear(now.getFullYear());
      setSelectedMonth(now.getMonth());
    } else if (preset === 'this_year') {
      setSelectedYear(now.getFullYear());
      setSelectedMonth(null);
    } else if (preset === 'last_year') {
      setSelectedYear(now.getFullYear() - 1);
      setSelectedMonth(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.titleRow}>
              <SlidersHorizontal size={18} color={palette.lime} />
              <Text style={styles.sheetTitle}>Filter Library</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close filter modal"
            >
              <X size={18} color={palette.secondary} />
            </Pressable>
          </View>

          <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
            {/* 1. Media Type Filter (ALL / PHOTO / VIDEO) */}
            <View style={styles.section}>
              <Text style={styles.sectionHeader}>MEDIA TYPE</Text>
              <View style={styles.typeSegmentRow}>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedType('all');
                  }}
                  style={[
                    styles.typeSegmentButton,
                    selectedType === 'all' && styles.typeSegmentButtonActive,
                  ]}
                >
                  <Layers size={15} color={selectedType === 'all' ? palette.lime : palette.secondary} />
                  <Text
                    style={[
                      styles.typeSegmentText,
                      selectedType === 'all' && styles.typeSegmentTextActive,
                    ]}
                  >
                    All Media
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedType('photo');
                  }}
                  style={[
                    styles.typeSegmentButton,
                    selectedType === 'photo' && styles.typeSegmentButtonActive,
                  ]}
                >
                  <ImageIcon size={15} color={selectedType === 'photo' ? palette.lime : palette.secondary} />
                  <Text
                    style={[
                      styles.typeSegmentText,
                      selectedType === 'photo' && styles.typeSegmentTextActive,
                    ]}
                  >
                    Photos
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedType('video');
                  }}
                  style={[
                    styles.typeSegmentButton,
                    selectedType === 'video' && styles.typeSegmentButtonActive,
                  ]}
                >
                  <Video size={15} color={selectedType === 'video' ? palette.lime : palette.secondary} />
                  <Text
                    style={[
                      styles.typeSegmentText,
                      selectedType === 'video' && styles.typeSegmentTextActive,
                    ]}
                  >
                    Videos
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* 2. Filter by Year */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionHeader}>YEAR</Text>
                {selectedYear !== null && (
                  <Pressable onPress={() => setSelectedYear(null)}>
                    <Text style={styles.clearText}>Clear</Text>
                  </Pressable>
                )}
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.yearScroll}>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedYear(null);
                  }}
                  style={[
                    styles.yearChip,
                    selectedYear === null && styles.yearChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.yearChipText,
                      selectedYear === null && styles.yearChipTextActive,
                    ]}
                  >
                    All Years
                  </Text>
                </Pressable>

                {YEARS.map((y) => {
                  const isSelected = selectedYear === y;
                  return (
                    <Pressable
                      key={y}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setSelectedYear(isSelected ? null : y);
                      }}
                      style={[styles.yearChip, isSelected && styles.yearChipActive]}
                    >
                      <Text
                        style={[
                          styles.yearChipText,
                          isSelected && styles.yearChipTextActive,
                        ]}
                      >
                        {y}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* 3. Filter by Month */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionHeader}>MONTH</Text>
                {selectedMonth !== null && (
                  <Pressable onPress={() => setSelectedMonth(null)}>
                    <Text style={styles.clearText}>Clear</Text>
                  </Pressable>
                )}
              </View>

              <View style={styles.monthsGrid}>
                {MONTHS.map((m, idx) => {
                  const isSelected = selectedMonth === idx;
                  return (
                    <Pressable
                      key={m}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setSelectedMonth(isSelected ? null : idx);
                      }}
                      style={[styles.monthTile, isSelected && styles.monthTileActive]}
                    >
                      <Text
                        style={[
                          styles.monthTileText,
                          isSelected && styles.monthTileTextActive,
                        ]}
                      >
                        {m}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* 4. Quick Presets */}
            <View style={styles.section}>
              <Text style={styles.sectionHeader}>QUICK PRESETS</Text>
              <View style={styles.presetsRow}>
                <Pressable
                  onPress={() => handleSelectPreset('all')}
                  style={styles.presetPill}
                >
                  <Text style={styles.presetText}>All Time</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleSelectPreset('this_month')}
                  style={styles.presetPill}
                >
                  <Text style={styles.presetText}>This Month</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleSelectPreset('this_year')}
                  style={styles.presetPill}
                >
                  <Text style={styles.presetText}>This Year</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleSelectPreset('last_year')}
                  style={styles.presetPill}
                >
                  <Text style={styles.presetText}>Last Year</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            <Pressable
              onPress={handleReset}
              style={styles.resetButton}
              accessibilityRole="button"
              accessibilityLabel="Reset all filters"
            >
              <RotateCcw size={15} color={palette.secondary} />
              <Text style={styles.resetText}>Reset</Text>
            </Pressable>

            <Pressable
              onPress={handleApply}
              style={styles.applyButton}
              accessibilityRole="button"
              accessibilityLabel="Apply filters"
            >
              <Text style={styles.applyText}>Apply Filter</Text>
            </Pressable>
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
    paddingHorizontal: 18,
    paddingBottom: 28,
    maxHeight: '86%',
    borderColor: palette.border,
    borderWidth: 1,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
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
  scrollBody: {
    marginBottom: 14,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionHeader: {
    fontFamily: typography.fontFamily,
    fontSize: 11,
    fontWeight: '700',
    color: palette.secondary,
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  clearText: {
    fontFamily: typography.fontFamily,
    fontSize: 12,
    fontWeight: '600',
    color: palette.lime,
  },
  typeSegmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typeSegmentButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1B1D22',
    borderColor: '#2A2D35',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
  },
  typeSegmentButtonActive: {
    backgroundColor: 'rgba(210, 248, 39, 0.12)',
    borderColor: palette.lime,
  },
  typeSegmentText: {
    fontFamily: typography.fontFamily,
    fontSize: 13,
    fontWeight: '600',
    color: palette.secondary,
  },
  typeSegmentTextActive: {
    color: palette.lime,
    fontWeight: '700',
  },
  yearScroll: {
    flexDirection: 'row',
  },
  yearChip: {
    backgroundColor: '#1B1D22',
    borderColor: '#2A2D35',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
  },
  yearChipActive: {
    backgroundColor: palette.lime,
    borderColor: palette.lime,
  },
  yearChipText: {
    fontFamily: typography.fontFamily,
    fontSize: 13,
    fontWeight: '600',
    color: palette.text,
  },
  yearChipTextActive: {
    color: palette.black,
    fontWeight: '700',
  },
  monthsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  monthTile: {
    width: '23%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1B1D22',
    borderColor: '#2A2D35',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
  },
  monthTileActive: {
    backgroundColor: 'rgba(210, 248, 39, 0.12)',
    borderColor: palette.lime,
  },
  monthTileText: {
    fontFamily: typography.fontFamily,
    fontSize: 13,
    fontWeight: '600',
    color: palette.text,
  },
  monthTileTextActive: {
    color: palette.lime,
    fontWeight: '700',
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetPill: {
    backgroundColor: '#1B1D22',
    borderColor: '#2A2D35',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  presetText: {
    fontFamily: typography.fontFamily,
    fontSize: 12,
    fontWeight: '500',
    color: palette.secondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 8,
    borderTopColor: palette.border,
    borderTopWidth: 1,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1B1D22',
    borderColor: '#2A2D35',
    borderWidth: 1,
    borderRadius: 14,
    height: 50,
    paddingHorizontal: 16,
  },
  resetText: {
    fontFamily: typography.fontFamily,
    fontSize: 14,
    fontWeight: '600',
    color: palette.secondary,
  },
  applyButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.lime,
    borderRadius: 14,
    height: 50,
  },
  applyText: {
    fontFamily: typography.fontFamily,
    fontSize: 15,
    fontWeight: '700',
    color: palette.black,
  },
});
