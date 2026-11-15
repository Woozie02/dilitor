import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Check, RotateCcw, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { palette, radius } from '../constants/theme';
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
      {/* Keep Action (Left) - Forest Green with Liquid Emerald Ripple */}
      <LiquidPressable
        onPress={onKeep}
        disabled={disabled}
        accessibilityLabel="Keep photo"
        liquidColor="rgba(255, 255, 255, 0.25)"
        hapticStyle={Haptics.ImpactFeedbackStyle.Medium}
        style={[
          styles.action,
          styles.keepAction,
          disabled && styles.actionDisabled,
        ]}
      >
        <Check size={18} color={palette.white} />
        <Text style={styles.keepLabel}>Keep</Text>
      </LiquidPressable>

      {/* Undo Action (Center) - Wobbly water bounce */}
      <LiquidPressable
        onPress={onUndo}
        disabled={!canUndo || disabled}
        accessibilityLabel="Undo last decision"
        liquidColor="rgba(36, 37, 31, 0.08)"
        hapticStyle={Haptics.ImpactFeedbackStyle.Light}
        style={[
          styles.undoAction,
          (!canUndo || disabled) && styles.undoDisabled,
        ]}
      >
        <RotateCcw
          size={18}
          color={canUndo && !disabled ? palette.text : palette.muted}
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

      {/* Delete Action (Right) - Soft Red with Liquid Crimson Ripple */}
      <LiquidPressable
        onPress={onDelete}
        disabled={disabled}
        accessibilityLabel="Stage photo for deletion"
        liquidColor="rgba(181, 83, 75, 0.2)"
        hapticStyle={Haptics.ImpactFeedbackStyle.Medium}
        style={[
          styles.action,
          styles.deleteAction,
          disabled && styles.actionDisabled,
        ]}
      >
        <X size={19} color={palette.red} />
        <Text style={styles.deleteLabel}>Delete</Text>
      </LiquidPressable>
    </View>
  );
};

const styles = StyleSheet.create({
  dock: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 9,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  action: {
    alignItems: 'center',
    borderRadius: radius.panel,
    flex: 1,
    flexDirection: 'row',
    gap: 7,
    height: 52,
    justifyContent: 'center',
  },
  keepAction: {
    backgroundColor: palette.green,
  },
  deleteAction: {
    backgroundColor: palette.redSoft,
  },
  keepLabel: {
    color: palette.white,
    fontSize: 14,
    fontWeight: '700',
  },
  deleteLabel: {
    color: palette.red,
    fontSize: 14,
    fontWeight: '700',
  },
  undoAction: {
    alignItems: 'center',
    backgroundColor: palette.white,
    borderColor: palette.border,
    borderRadius: radius.panel,
    borderWidth: 1,
    height: 52,
    justifyContent: 'center',
    width: 64,
  },
  undoDisabled: {
    opacity: 0.5,
  },
  undoLabel: {
    color: palette.text,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  undoLabelDisabled: {
    color: palette.muted,
  },
  actionDisabled: {
    opacity: 0.45,
  },
});
