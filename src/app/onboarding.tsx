import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, ArrowRight, Shield, X, Image as ImageIcon } from 'lucide-react-native';
import { usePermissions } from '../hooks/usePermissions';
import { Brand, PrimaryButton } from '../components/primitives';
import { palette, typography } from '../constants/theme';

export default function OnboardingScreen() {
  const { requestPermission } = usePermissions();

  const handleGrantAccess = async () => {
    const result = await requestPermission();
    if (result === 'granted' || result === 'limited') {
      router.replace('/');
    } else {
      router.replace('/permission-denied');
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Brand />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close onboarding"
              onPress={() => router.back()}
              style={styles.closeButton}
            >
              <X size={18} color={palette.secondary} />
            </Pressable>
          </View>

          <Text style={styles.eyebrow}>A simpler way to sort</Text>
          <Text style={styles.title}>Sort at{'\n'}your own pace.</Text>
          <Text style={styles.subtitle}>
            Review photos one by one. Keep what you want; set aside the rest for a second look.
          </Text>

          {/* Feature Rows */}
          <View style={styles.featureList}>
            <View style={styles.featureRow}>
              <ArrowLeft size={18} color={palette.green} />
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Swipe left to keep</Text>
                <Text style={styles.featureBody}>Save the photos and videos you want to preserve.</Text>
              </View>
            </View>

            <View style={styles.featureRow}>
              <ArrowRight size={18} color={palette.red} />
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Swipe right to delete</Text>
                <Text style={styles.featureBody}>Stage clutter for one single, careful review.</Text>
              </View>
            </View>

            <View style={[styles.featureRow, { borderBottomWidth: 0 }]}>
              <Shield size={18} color={palette.secondary} />
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>30-day recovery</Text>
                <Text style={styles.featureBody}>Removed items move to iOS Recently Deleted for 30 days.</Text>
              </View>
            </View>
          </View>

          <PrimaryButton
            title="Allow Photo Access"
            icon={<ImageIcon size={17} color={palette.white} />}
            onPress={handleGrantAccess}
          />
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
    marginBottom: 32,
  },
  closeButton: {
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
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 38,
  },
  subtitle: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 10,
    marginBottom: 28,
  },
  featureList: {
    marginBottom: 28,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    paddingVertical: 14,
    borderBottomColor: palette.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  featureText: {
    flex: 1,
    gap: 3,
  },
  featureTitle: {
    fontFamily: typography.fontFamily,
    color: palette.text,
    fontSize: 14,
    fontWeight: '600',
  },
  featureBody: {
    fontFamily: typography.fontFamily,
    color: palette.secondary,
    fontSize: 12,
    lineHeight: 17,
  },
});
