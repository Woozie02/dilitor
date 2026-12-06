import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Check, RotateCcw, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { palette, typography } from '../constants/theme';
import { LiquidPressable } from './LiquidPressable';

interface ControlBarProps {
  onKeep: () => void;
  onUndo: () => void;
  onDelete: () => void;
  canUndo: boolean;
  disabled?: boolean;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  onKeep,
  onUndo,
  onDelete,
  canUndo,
  disabled = false,
}) => {
  return (
    <View style={styles.dock}>
      {/* Keep Action (Left) - Bright Fluorescent Lime with Black Text */}
      <LiquidPressable
        onPress={onKeep}
        disabled={disabled}
        accessibilityLabel="Keep photo"
        liquidColor="rgba(0, 0, 0, 0.2)"
        hapticStyle={Haptics.ImpactFeedbackStyle.Medium}
        style={[
          styles.action,
          styles.keepAction,
          disabled && styles.actionDisabled,
        ]}
      >
        <Check size={20} color={palette.black} strokeWidth={2.6} />
        <Text style={styles.keepLabel}>Keep</Text>
      </LiquidPressable>

      {/* Undo Action (Center) - Dark button with column layout */}
      <LiquidPressable
        onPress={onUndo}
        disabled={!canUndo || disabled}
        accessibilityLabel="Undo last decision"
        liquidColor="rgba(255, 255, 255, 0.08)"
        hapticStyle={Haptics.ImpactFeedbackStyle.Light}
        style={[
          styles.undoAction,
          (!canUndo || disabled) && styles.undoDisabled,
        ]}
      >
        <RotateCcw
          size={18}
          color={canUndo && !disabled ? palette.secondary : palette.muted}
        />
        <Text
          style={[
            styles.undoLabel,
            (!canUndo || disabled) && styles.undoLabelDisabled,
          ]}
        >
          Undo
        </Text>
      </LiquidPressable>

      {/* Delete Action (Right) - Dark button with White Text & X */}
      <LiquidPressable
        onPress={onDelete}
        disabled={disabled}
        accessibilityLabel="Stage photo for deletion"
        liquidColor="rgba(255, 255, 255, 0.12)"
        hapticStyle={Haptics.ImpactFeedbackStyle.Medium}
        style={[
          styles.action,
          styles.deleteAction,
          disabled && styles.actionDisabled,
        ]}
      >
        <X size={20} color={palette.white} strokeWidth={2.4} />
        <Text style={styles.deleteLabel}>Delete</Text>
      </LiquidPressable>
    </View>
  );
};

const styles = StyleSheet.create({
  dock: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  action: {
    alignItems: 'center',
    borderRadius: 16,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    height: 56,
    justifyContent: 'center',
  },
  keepAction: {
    backgroundColor: palette.lime,
  },
  deleteAction: {
    backgroundColor: '#1B1D22',
    borderColor: '#2A2D34',
    borderWidth: 1,
  },
  keepLabel: {
    fontFamily: typography.fontFamily,
    color: palette.black,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  deleteLabel: {
    fontFamily: typography.fontFamily,
    color: palette.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  undoAction: {
    alignItems: 'center',
    backgroundColor: '#1B1D22',
    borderColor: '#2A2D34',
    borderRadius: 16,
    borderWidth: 1,
    height: 56,
    justifyContent: 'center',
    width: 64,
    gap: 2,
  },
  undoDisabled: {
    opacity: 0.4,
  },
  undoLabel: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 11,
    fontWeight: '600',
  },
  undoLabelDisabled: {
    color: palette.muted,
  },
  actionDisabled: {
    opacity: 0.45,
  },
});
