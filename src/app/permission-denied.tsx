import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, ExternalLink } from 'lucide-react-native';
import { usePermissions } from '../hooks/usePermissions';
import { Brand, PrimaryButton } from '../components/primitives';
import { palette, radius, typography } from '../constants/theme';

export default function PermissionDeniedScreen() {
  const { openSettings, checkStatus } = usePermissions();

  const handleRefresh = async () => {
    await checkStatus();
    router.replace('/');
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to onboarding"
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <ArrowLeft size={18} color={palette.secondary} />
            </Pressable>
            <Brand compact />
            <View style={{ width: 40 }} />
          </View>

          <Text style={styles.eyebrow}>Photo access</Text>
          <Text style={styles.title}>You’re in control.</Text>
          <Text style={styles.subtitle}>
            Choose which photos DILITOR can show. You can change this at any time in iOS Settings.
          </Text>

          {/* Steps Card */}
          <View style={styles.stepsCard}>
            <Text style={styles.stepsHeading}>Change access in Settings</Text>
            <View style={styles.step}>
              <Text style={styles.stepNumber}>1</Text>
              <Text style={styles.stepBody}>Open Settings on your iPhone.</Text>
            </View>
            <View style={styles.step}>
              <Text style={styles.stepNumber}>2</Text>
              <Text style={styles.stepBody}>Scroll down and tap DILITOR.</Text>
            </View>
            <View style={styles.step}>
              <Text style={styles.stepNumber}>3</Text>
              <Text style={styles.stepBody}>Tap Photos.</Text>
            </View>
            <View style={[styles.step, { borderBottomWidth: 0 }]}>
              <Text style={styles.stepNumber}>4</Text>
              <Text style={styles.stepBody}>Choose Full Access or Selected Photos.</Text>
            </View>
          </View>

          <PrimaryButton
            title="Open Settings"
            icon={<ExternalLink size={16} color={palette.text} />}
            tone="neutral"
            onPress={openSettings}
          />

          <Pressable
            accessibilityRole="button"
            onPress={handleRefresh}
            style={({ pressed }) => [styles.refreshButton, pressed && styles.pressed]}
          >
            <Text style={styles.refreshText}>I’ve Enabled Access</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: '#1A1B20',
    borderColor: '#2A2D35',
    borderRadius: 12,
    borderWidth: 1,
    height: 40,
    width: 40,
    justifyContent: 'center',
  },
  eyebrow: {
    fontFamily: typography.fontFamily,
    color: palette.lime,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 8,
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
    marginTop: 8,
    marginBottom: 20,
  },
  stepsCard: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: radius.panel,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
    marginBottom: 16,
  },
  stepsHeading: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 42,
    borderBottomColor: palette.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  stepNumber: {
    fontFamily: typography.fontFamily,
    color: palette.lime,
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    width: 18,
  },
  stepBody: {
    fontFamily: typography.fontFamily,
    color: palette.text,
    fontSize: 13,
    flex: 1,
  },
  refreshButton: {
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
    marginTop: 8,
  },
  refreshText: {
    fontFamily: typography.fontFamily,
    color: palette.lime,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.75,
  },
});
