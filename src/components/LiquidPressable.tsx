import React from 'react';
import { StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

interface LiquidPressableProps {
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  hapticStyle?: Haptics.ImpactFeedbackStyle;
  liquidColor?: string;
  accessibilityRole?: 'button' | 'radio' | 'checkbox';
  accessibilityLabel?: string;
}

/**
 * High-feel interactive button wrapper providing a liquid jelly/wave impulse
 * and expanding water-ripple effect when tapped.
 */
export const LiquidPressable: React.FC<LiquidPressableProps> = ({
  onPress,
  disabled = false,
  style,
  children,
  hapticStyle = Haptics.ImpactFeedbackStyle.Light,
  liquidColor = 'rgba(53, 104, 77, 0.15)',
  accessibilityRole = 'button',
  accessibilityLabel,
}) => {
  const scale = useSharedValue(1);
  const rippleScale = useSharedValue(0);
  const rippleOpacity = useSharedValue(0);
  const skewX = useSharedValue(0);

  const triggerHaptic = () => {
    Haptics.impactAsync(hapticStyle);
  };

  const triggerPress = () => {
    if (onPress && !disabled) {
      onPress();
    }
  };

  const tapGesture = Gesture.Tap()
    .enabled(!disabled)
    .onBegin(() => {
      'worklet';
      // Compression spring like pressing into liquid
      scale.value = withSpring(0.92, { damping: 12, stiffness: 220 });
      // Wave ripple expansion
      rippleScale.value = 0.2;
      rippleOpacity.value = 0.6;
      rippleScale.value = withSpring(1.8, { damping: 14, stiffness: 120 });
      rippleOpacity.value = withSpring(0, { damping: 14, stiffness: 100 });
      runOnJS(triggerHaptic)();
    })
    .onFinalize((_, success) => {
      'worklet';
      // Bouncy wavy liquid rebound
      scale.value = withSequence(
        withSpring(1.06, { damping: 8, stiffness: 240 }),
        withSpring(0.98, { damping: 10, stiffness: 200 }),
        withSpring(1, { damping: 12, stiffness: 180 })
      );

      // Subtle wobble wave
      skewX.value = withSequence(
        withSpring(-2.5, { damping: 8, stiffness: 200 }),
        withSpring(2, { damping: 10, stiffness: 180 }),
        withSpring(0, { damping: 12, stiffness: 160 })
      );

      if (success) {
        runOnJS(triggerPress)();
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { skewX: `${skewX.value}deg` },
      ],
    };
  });

  const rippleAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: rippleScale.value }],
      opacity: rippleOpacity.value,
    };
  });

  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View
        style={[style, animatedStyle, styles.container]}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
      >
        {/* Subtle liquid inner wave ring */}
        <Animated.View
          style={[
            styles.ripple,
            { backgroundColor: liquidColor },
            rippleAnimatedStyle,
          ]}
          pointerEvents="none"
        />
        {children}
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  ripple: {
    ...StyleSheet.absoluteFill,
    borderRadius: 999,
  },
});
