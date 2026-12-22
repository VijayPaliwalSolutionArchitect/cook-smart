import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { useRouter } from 'expo-router';
import { useAuth } from '@/store/auth-store';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '@/theme/tokens';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const router = useRouter();
  const { login, loginWithGoogleToken, loginWithGoogleDemo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const googleConfigured = Boolean(
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
      process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ||
      process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  );

  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  });

  useEffect(() => {
    if (response?.type === 'success' && response.authentication?.accessToken) {
      setIsLoading(true);
      setError(null);
      loginWithGoogleToken(response.authentication.accessToken)
        .then((user) => {
          router.replace(user.role === 'admin' ? '/admin' : '/(tabs)');
        })
        .catch((err) => setError(err instanceof Error ? err.message : 'Google Sign-In failed.'))
        .finally(() => setIsLoading(false));
    }
  }, [response, loginWithGoogleToken, router]);

  const handleLogin = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const user = await login(email, password);
      router.replace(user.role === 'admin' ? '/admin' : '/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGooglePress = async () => {
    setError(null);
    if (googleConfigured && request) {
      await promptAsync();
      return;
    }
    if (__DEV__) {
      setIsLoading(true);
      try {
        const user = await loginWithGoogleDemo();
        router.replace(user.role === 'admin' ? '/admin' : '/(tabs)');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Google demo login failed.');
      } finally {
        setIsLoading(false);
      }
      return;
    }
    setError(
      'Google Login is not configured yet. Add EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID (and iOS/Android IDs) to .env.',
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.brand}>CookSmart</Text>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Sign in to sync your pantry, saved recipes, or access the Admin Portal.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Minimum 8 characters"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(auth)/forgot-password')}
            style={styles.linkBtn}
          >
            <Text style={styles.linkText}>Forgot password?</Text>
          </Pressable>

          {error && (
            <View style={styles.errorBox} accessibilityLiveRegion="assertive">
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Pressable
            accessibilityRole="button"
            disabled={isLoading}
            onPress={handleLogin}
            style={styles.primaryBtn}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={styles.primaryBtnText}>Sign In</Text>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Login with Google"
            disabled={isLoading}
            onPress={handleGooglePress}
            style={styles.googleBtn}
          >
            <View style={styles.googleBadge}>
              <Text style={styles.googleBadgeText}>G</Text>
            </View>
            <Text style={styles.googleBtnText}>
              {googleConfigured
                ? 'Login with Google'
                : __DEV__
                  ? 'Login with Google (Dev Demo)'
                  : 'Login with Google'}
            </Text>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(auth)/register')}
          style={styles.footerLink}
        >
          <Text style={styles.footerText}>
            New to CookSmart? <Text style={styles.footerAccent}>Create an account</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  container: { padding: spacing.sm, gap: spacing.md, maxWidth: 460, width: '100%', alignSelf: 'center' },
  backBtn: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.chip,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  backText: { ...typography.label, color: colors.textPrimary },
  header: { gap: spacing.xs },
  brand: { ...typography.label, color: colors.primary },
  title: { ...typography.h1, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  label: { ...typography.label, color: colors.textSecondary },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.elevated,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.chip,
    paddingHorizontal: spacing.sm,
    minHeight: 48,
  },
  linkBtn: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', alignSelf: 'flex-end' },
  linkText: { ...typography.label, color: colors.primary },
  errorBox: {
    backgroundColor: colors.elevated,
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: radius.chip,
    padding: spacing.xs,
  },
  errorText: { ...typography.label, color: colors.danger },
  primaryBtn: {
    minHeight: 52,
    borderRadius: radius.card,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: { ...typography.h3, color: colors.onPrimary, fontWeight: '700' },
  googleBtn: {
    minHeight: 48,
    borderRadius: radius.card,
    backgroundColor: colors.elevated,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  googleBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.textPrimary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.canvas,
  },
  googleBtnText: { ...typography.label, color: colors.textPrimary, fontWeight: '700' },
  footerLink: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', alignItems: 'center' },
  footerText: { ...typography.body, color: colors.textSecondary },
  footerAccent: { color: colors.primary, fontWeight: '700' },
});
