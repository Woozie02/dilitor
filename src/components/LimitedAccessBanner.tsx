import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image as ImageIcon, ChevronRight } from 'lucide-react-native';
import { palette, radius, typography } from '../constants/theme';

interface LimitedAccessBannerProps {
  onPressSettings: () => void;
}

export const LimitedAccessBanner: React.FC<LimitedAccessBannerProps> = ({ onPressSettings }) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Limited photo access. Manage settings"
      onPress={onPressSettings}
      style={({ pressed }) => [styles.accessBanner, pressed && styles.bannerPressed]}
    >
      <View style={styles.iconContainer}>
        <ImageIcon size={18} color={palette.lime} />
      </View>
      <View style={styles.accessCopy}>
        <Text style={styles.accessTitle}>Limited photo access</Text>
        <Text style={styles.accessSubtitle}>Showing selected photos</Text>
      </View>
      <View style={styles.actionRow}>
        <Text style={styles.manageText}>Manage</Text>
        <ChevronRight size={15} color={palette.lime} />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  accessBanner: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: radius.panel,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    minHeight: 56,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bannerPressed: {
    opacity: 0.8,
  },
  iconContainer: {
    alignItems: 'center',
    backgroundColor: palette.limeDark,
    borderColor: 'rgba(210, 248, 39, 0.25)',
    borderRadius: 10,
    borderWidth: 1,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  accessCopy: {
    flex: 1,
    gap: 2,
  },
  accessTitle: {
    fontFamily: typography.fontFamily,
    color: palette.white,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  accessSubtitle: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 12,
  },
  actionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2,
  },
  manageText: {
    fontFamily: typography.fontFamily,
    color: palette.lime,
    fontSize: 13,
    fontWeight: '600',
  },
});
