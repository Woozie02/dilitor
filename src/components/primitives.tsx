import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Aperture, Trash2 } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { palette, radius, typography } from '../constants/theme';
import { LiquidPressable } from './LiquidPressable';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <View style={styles.brandRow} accessibilityLabel="DILITOR gallery cleaner">
      <Aperture size={19} color={palette.lime} />
      <Text style={[styles.brandName, compact && styles.brandNameCompact]}>DILITOR</Text>
    </View>
  );
}

export function TrashPill({ count, onPress }: { count: number; onPress: () => void }) {
  return (
    <LiquidPressable
      accessibilityLabel={`Review ${count} items staged for deletion`}
      onPress={onPress}
      liquidColor="rgba(210, 248, 39, 0.15)"
      hapticStyle={Haptics.ImpactFeedbackStyle.Light}
      style={styles.trashPill}
    >
      <Trash2 size={15} color={palette.lime} />
      <Text style={styles.trashCount}>{count}</Text>
      <Text style={styles.trashLabel}>Review</Text>
    </LiquidPressable>
  );
}

export function IconButton({
  onPress,
  label,
  children,
  style,
}: {
  onPress: () => void;
  label: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <LiquidPressable
      accessibilityLabel={label}
      onPress={onPress}
      liquidColor="rgba(255, 255, 255, 0.1)"
      hapticStyle={Haptics.ImpactFeedbackStyle.Light}
      style={[styles.iconButton, style]}
    >
      {children}
    </LiquidPressable>
  );
}

export function PrimaryButton({
  title,
  onPress,
  icon,
  tone = 'green',
  accessibilityLabel,
  style,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  icon?: React.ReactNode;
  tone?: 'green' | 'red' | 'neutral' | 'blue';
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  const buttonTone = toneStyles[tone];
  const liquidColor =
    tone === 'red'
      ? 'rgba(239, 68, 68, 0.3)'
      : tone === 'green'
      ? 'rgba(0, 0, 0, 0.2)'
      : 'rgba(255, 255, 255, 0.15)';

  return (
    <LiquidPressable
      accessibilityLabel={accessibilityLabel ?? title}
      disabled={disabled}
      onPress={onPress}
      liquidColor={liquidColor}
      hapticStyle={Haptics.ImpactFeedbackStyle.Medium}
      style={[
        styles.primaryButton,
        buttonTone.button,
        style,
        disabled && styles.disabledButton,
      ]}
    >
      {icon}
      <Text style={[styles.primaryButtonText, buttonTone.text]}>{title}</Text>
    </LiquidPressable>
  );
}

const stylesForTone = StyleSheet.create({
  green: { backgroundColor: palette.lime },
  red: { backgroundColor: palette.redSoft, borderColor: palette.red, borderWidth: 1 },
  neutral: { backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1 },
  blue: { backgroundColor: '#1E293B', borderColor: palette.blue, borderWidth: 1 },
});

const toneStyles = {
  green: { button: stylesForTone.green, text: { color: palette.black } },
  red: { button: stylesForTone.red, text: { color: palette.red } },
  neutral: { button: stylesForTone.neutral, text: { color: palette.text } },
  blue: { button: stylesForTone.blue, text: { color: palette.blue } },
};

const styles = StyleSheet.create({
  brandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  brandName: {
    fontFamily: typography.fontFamily,
    color: palette.white,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  brandNameCompact: {
    fontSize: 14,
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: '#1A1B20',
    borderColor: '#2A2D35',
    borderRadius: 20,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  trashPill: {
    alignItems: 'center',
    backgroundColor: '#1A1B20',
    borderColor: '#2A2D35',
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    height: 40,
    justifyContent: 'center',
    paddingHorizontal: 13,
  },
  trashCount: {
    fontFamily: typography.fontFamily,
    color: palette.lime,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
  },
  trashLabel: {
    fontFamily: typography.fontFamily,
    color: palette.white,
    fontSize: 12,
    fontWeight: '600',
  },
  primaryButton: {
    alignItems: 'center',
    borderRadius: radius.panel,
    flexDirection: 'row',
    gap: 9,
    height: 54,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  primaryButtonText: {
    fontFamily: typography.fontFamily,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  disabledButton: {
    opacity: 0.45,
  },
});
