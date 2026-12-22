/**
 * Admin Portal Route Guard (`auth-and-security` + `expo-data-fetching`).
 * Gates on `isAuthHydrated` before checking `isAuthenticated` and `isAdmin`
 * so deep links to `/admin` never flash unauthorized content.
 */

import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Slot, useRouter } from 'expo-router';
import { useAuth } from '@/store/auth-store';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '@/theme/tokens';

export default function AdminLayout() {
  const router = useRouter();
  const { isAuthHydrated, isAuthenticated, isAdmin, user } = useAuth();

  if (!isAuthHydrated) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.subtext}>Verifying admin session...</Text>
      </SafeAreaView>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <SafeAreaView style={styles.centered}>
        <View style={styles.guardCard}>
          <Text style={styles.title}>Admin Access Required</Text>
          <Text style={styles.subtext}>
            {isAuthenticated
              ? `Signed in as ${user?.email} (${user?.role}). An administrator role is required to open /admin.`
              : 'Sign in with an administrator account to manage CMS banners, images, recipes, users, and email templates.'}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/(auth)/login')}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Go to Sign In</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/(tabs)')}
            style={styles.secondaryBtn}
          >
            <Text style={styles.secondaryBtnText}>Return to CookSmart App</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return <Slot />;
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: colors.canvas,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.sm,
  },
  guardCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.md,
    gap: spacing.sm,
  },
  title: { ...typography.h2, color: colors.textPrimary },
  subtext: { ...typography.body, color: colors.textSecondary },
  primaryBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.chip,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: { ...typography.label, color: colors.onPrimary, fontWeight: '700' },
  secondaryBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.chip,
    backgroundColor: colors.elevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryBtnText: { ...typography.label, color: colors.textPrimary },
});
