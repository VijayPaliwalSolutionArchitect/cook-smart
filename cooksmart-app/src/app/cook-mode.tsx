/**
 * Hands-Free Cook Mode & Per-Step Countdown Timers (`/cook-mode`).
 *
 * Designed for real kitchen use:
 * - High-contrast large typography (#FFFFFF on #121212) readable from counter distance.
 * - Automatic duration extraction from step text (e.g., "5-6 minutes" -> 06:00 timer).
 * - Large >= 52px Previous / Next Step controls and Start/Pause/Reset/+1m timer actions.
 */

import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useRecipeStore } from '@/store/recipe-store';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '@/theme/tokens';
import { extractDurationSeconds, formatCountdown } from '@/utils/step-timer';

const DEFAULT_MANUAL_TIMER_SEC = 300; // 5 minutes fallback when step has no explicit time

export default function CookModeScreen() {
  const router = useRouter();
  const { activeRecipe } = useRecipeStore();
  const [stepIndex, setStepIndex] = useState(0);

  const steps = activeRecipe?.steps ?? [];
  const currentStepText = steps[stepIndex] ?? '';
  const detectedSeconds = useMemo(
    () => extractDurationSeconds(currentStepText),
    [currentStepText],
  );
  const initialSeconds = detectedSeconds ?? DEFAULT_MANUAL_TIMER_SEC;

  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);

  // Reset timer cleanly whenever the user moves to a different step
  useEffect(() => {
    setIsRunning(false);
    setSecondsLeft(initialSeconds);
  }, [stepIndex, initialSeconds]);

  // Countdown tick
  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  if (!activeRecipe || steps.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyWrap}>
          <Text style={styles.stepText}>No active recipe steps to cook.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Back to Recipes</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const progressPct = ((stepIndex + 1) / steps.length) * 100;
  const isLastStep = stepIndex === steps.length - 1;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Exit Cook Mode"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/recipe'))}
          style={styles.exitBtn}
        >
          <Text style={styles.exitText}>Exit</Text>
        </Pressable>
        <View style={styles.headerMeta}>
          <Text style={styles.recipeTitle} numberOfLines={1}>
            {activeRecipe.name}
          </Text>
          <Text style={styles.stepCounter}>
            Step {stepIndex + 1} of {steps.length}
          </Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.stepCard}>
          <View style={styles.stepBadge}>
            <Text style={styles.stepBadgeText}>STEP {stepIndex + 1}</Text>
          </View>
          <Text style={styles.stepText}>{currentStepText}</Text>
        </View>

        <View style={styles.timerCard}>
          <Text style={styles.timerLabel}>
            {detectedSeconds
              ? 'Detected Step Timer'
              : 'Kitchen Timer (5 min default)'}
          </Text>
          <Text
            style={[styles.timerDigits, secondsLeft === 0 && styles.timerDone]}
            accessibilityLiveRegion="polite"
          >
            {secondsLeft === 0 ? 'DONE!' : formatCountdown(secondsLeft)}
          </Text>

          <View style={styles.timerControls}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setIsRunning((r) => !r)}
              style={styles.timerPrimaryBtn}
            >
              <Text style={styles.timerPrimaryText}>
                {isRunning ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start Timer'}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setIsRunning(false);
                setSecondsLeft(initialSeconds);
              }}
              style={styles.timerSecondaryBtn}
            >
              <Text style={styles.timerSecondaryText}>Reset</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => setSecondsLeft((s) => s + 60)}
              style={styles.timerSecondaryBtn}
            >
              <Text style={styles.timerSecondaryText}>+1m</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footerNav}>
        <Pressable
          accessibilityRole="button"
          disabled={stepIndex === 0}
          onPress={() => setStepIndex((i) => Math.max(0, i - 1))}
          style={[styles.navSecondaryBtn, stepIndex === 0 && styles.disabledBtn]}
        >
          <Text style={styles.navSecondaryText}>Previous</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (isLastStep) {
              router.canGoBack() ? router.back() : router.replace('/(tabs)/recipe');
            } else {
              setStepIndex((i) => Math.min(steps.length - 1, i + 1));
            }
          }}
          style={styles.navPrimaryBtn}
        >
          <Text style={styles.navPrimaryText}>
            {isLastStep ? 'Finish Cooking' : 'Next Step'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  emptyWrap: { flex: 1, padding: spacing.md, justifyContent: 'center', gap: spacing.md },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  exitBtn: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.chip,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  exitText: { ...typography.label, color: colors.textPrimary },
  headerMeta: { flex: 1 },
  recipeTitle: { ...typography.label, color: colors.textMuted },
  stepCounter: { ...typography.h3, color: colors.textPrimary },
  progressTrack: {
    height: 4,
    backgroundColor: colors.elevated,
    width: '100%',
  },
  progressFill: {
    height: 4,
    backgroundColor: colors.primary,
  },
  content: { padding: spacing.sm, gap: spacing.md, flexGrow: 1 },
  stepCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.md,
    gap: spacing.sm,
  },
  stepBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  stepBadgeText: { ...typography.label, color: colors.onPrimary, fontWeight: '700' },
  stepText: {
    fontSize: 22,
    lineHeight: 32,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  timerCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.sm,
  },
  timerLabel: { ...typography.label, color: colors.textSecondary },
  timerDigits: {
    fontSize: 44,
    lineHeight: 52,
    fontWeight: '700',
    color: colors.primary,
    fontVariant: ['tabular-nums'],
  },
  timerDone: { color: colors.accentSuccess },
  timerControls: { flexDirection: 'row', gap: spacing.xs, width: '100%' },
  timerPrimaryBtn: {
    flex: 2,
    minHeight: 48,
    borderRadius: radius.chip,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerPrimaryText: { ...typography.label, color: colors.onPrimary, fontWeight: '700' },
  timerSecondaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.chip,
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerSecondaryText: { ...typography.label, color: colors.textPrimary },
  footerNav: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  navSecondaryBtn: {
    flex: 1,
    minHeight: 52,
    borderRadius: radius.card,
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navSecondaryText: { ...typography.h3, color: colors.textPrimary },
  navPrimaryBtn: {
    flex: 2,
    minHeight: 52,
    borderRadius: radius.card,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navPrimaryText: { ...typography.h3, color: colors.onPrimary, fontWeight: '700' },
  primaryBtn: {
    minHeight: 52,
    borderRadius: radius.card,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: { ...typography.h3, color: colors.onPrimary, fontWeight: '700' },
  disabledBtn: { opacity: 0.4 },
});
