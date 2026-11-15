import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image as ImageIcon, ChevronRight } from 'lucide-react-native';
import { palette, radius } from '../constants/theme';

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
      <ImageIcon size={16} color={palette.secondary} />
      <View style={styles.accessCopy}>
        <Text style={styles.accessTitle}>Limited photo access</Text>
        <Text style={styles.accessSubtitle}>Showing selected photos</Text>
      </View>
      <Text style={styles.manageText}>Manage</Text>
      <ChevronRight size={15} color={palette.muted} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  accessBanner: {
    alignItems: 'center',
    backgroundColor: palette.canvasMuted,
    borderRadius: radius.panel,
    flexDirection: 'row',
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 10,
    minHeight: 50,
    paddingHorizontal: 14,
  },
  bannerPressed: {
    opacity: 0.75,
  },
  accessCopy: {
    flex: 1,
    gap: 2,
  },
  accessTitle: {
    color: palette.text,
    fontSize: 12,
    fontWeight: '600',
  },
  accessSubtitle: {
    color: palette.secondary,
    fontSize: 11,
  },
  manageText: {
    color: palette.text,
    fontSize: 12,
    fontWeight: '600',
  },
});
