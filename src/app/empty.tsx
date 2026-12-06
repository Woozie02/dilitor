import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Check, ArrowRight } from 'lucide-react-native';
import { useMediaStore } from '../store/useMediaStore';
import { Brand, PrimaryButton } from '../components/primitives';
import { palette, radius, typography } from '../constants/theme';

export default function EmptyScreen() {
  const { keepIds, trashQueue } = useMediaStore();

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Brand />
        </View>

        <View style={styles.hero}>
          <View style={styles.checkCircle}>
            <Check size={24} color={palette.green} />
          </View>
          <Text style={styles.eyebrow}>Session complete</Text>
          <Text style={styles.title}>You’re All Caught Up!</Text>
          <Text style={styles.subtitle}>
            Here’s how this sorting session went.
          </Text>
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{keepIds.size}</Text>
            <Text style={styles.metricLabel}>Total kept</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.metric}>
            <Text style={[styles.metricValue, { color: palette.red }]}>
              {trashQueue.length}
            </Text>
            <Text style={styles.metricLabel}>Total staged for deletion</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          {trashQueue.length > 0 ? (
            <PrimaryButton
              title={`Review & Empty Trash (${trashQueue.length})`}
              icon={<ArrowRight size={16} color={palette.white} />}
              onPress={() => router.push('/review')}
            />
          ) : null}

          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/')}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.secondaryText}>Back to Deck</Text>
          </Pressable>
        </View>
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
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 20,
    justifyContent: 'space-between',
  },
  header: {
    marginBottom: 20,
  },
  hero: {
    alignItems: 'flex-start',
    paddingLeft: 4,
  },
  checkCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.lime,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  eyebrow: {
    fontFamily: typography.fontFamily,
    color: palette.lime,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  title: {
    fontFamily: typography.fontFamily,
    color: palette.text,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  subtitle: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: radius.panel,
    borderWidth: 1,
    paddingVertical: 18,
    marginVertical: 24,
  },
  metric: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 3,
  },
  metricValue: {
    fontFamily: typography.fontFamily,
    color: palette.text,
    fontSize: 26,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  metricLabel: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 12,
  },
  divider: {
    width: 1,
    height: 44,
    backgroundColor: palette.border,
  },
  actions: {
    gap: 10,
  },
  secondaryButton: {
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
  },
  secondaryText: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.75,
  },
});
