import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Aperture, Trash2 } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { palette, radius } from '../constants/theme';
import { LiquidPressable } from './LiquidPressable';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <View style={styles.brandRow} accessibilityLabel="DILITOR gallery cleaner">
      <Aperture size={18} color={palette.green} />
      <Text style={[styles.brandName, compact && styles.brandNameCompact]}>DILITOR</Text>
    </View>
  );
}

export function TrashPill({ count, onPress }: { count: number; onPress: () => void }) {
  return (
    <LiquidPressable
      accessibilityLabel={`Review ${count} items staged for deletion`}
      onPress={onPress}
      liquidColor="rgba(181, 83, 75, 0.15)"
      hapticStyle={Haptics.ImpactFeedbackStyle.Light}
      style={styles.trashPill}
    >
      <Trash2 size={15} color={palette.red} />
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
      liquidColor="rgba(36, 37, 31, 0.08)"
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
      ? 'rgba(181, 83, 75, 0.3)'
      : tone === 'green'
      ? 'rgba(255, 255, 255, 0.25)'
      : 'rgba(36, 37, 31, 0.1)';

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
  green: { backgroundColor: palette.green },
  red: { backgroundColor: palette.redSoft },
  neutral: { backgroundColor: palette.white, borderColor: palette.border, borderWidth: 1 },
  blue: { backgroundColor: '#EDF1F3' },
});

const toneStyles = {
  green: { button: stylesForTone.green, text: { color: palette.white } },
  red: { button: stylesForTone.red, text: { color: palette.red } },
  neutral: { button: stylesForTone.neutral, text: { color: palette.text } },
  blue: { button: stylesForTone.blue, text: { color: palette.blue } },
};

const styles = StyleSheet.create({
  brandRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  brandName: { color: palette.text, fontSize: 15, fontWeight: '700', letterSpacing: 0.8 },
  brandNameCompact: { fontSize: 14 },
  iconButton: {
    alignItems: 'center',
    backgroundColor: palette.white,
    borderColor: palette.border,
    borderRadius: 12,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  trashPill: {
    alignItems: 'center',
    backgroundColor: palette.white,
    borderColor: palette.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 7,
    height: 40,
    justifyContent: 'center',
    paddingHorizontal: 13,
  },
  trashCount: { color: palette.text, fontSize: 13, fontVariant: ['tabular-nums'], fontWeight: '700' },
  trashLabel: { color: palette.secondary, fontSize: 11, fontWeight: '600' },
  primaryButton: {
    alignItems: 'center',
    borderRadius: 12,
    flexDirection: 'row',
    gap: 9,
    height: 52,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  primaryButtonText: { fontSize: 15, fontWeight: '700', letterSpacing: 0 },
  disabledButton: { opacity: 0.45 },
});
