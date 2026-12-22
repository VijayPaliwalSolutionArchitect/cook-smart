import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { authService } from '@/services/auth-service';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '@/theme/tokens';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'request' | 'confirm'>('request');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRequestCode = async () => {
    setError(null);
    try {
      const res = await authService.requestPasswordReset(email);
      setStatusMsg(
        res.devPreviewCode
          ? `${res.message} Dev preview code: ${res.devPreviewCode}`
          : res.message,
      );
      setStep('confirm');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset code.');
    }
  };

  const handleReset = async () => {
    setError(null);
    try {
      await authService.confirmPasswordReset(email, code, newPassword);
      router.replace('/(auth)/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset password.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Pressable
          accessibilityRole="button"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(auth)/login'))}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <Text style={styles.title}>Reset Password</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Account Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />

          {step === 'confirm' && (
            <>
              <Text style={styles.label}>6-Digit Verification Code</Text>
              <TextInput
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                placeholder="123456"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />

              <Text style={styles.label}>New Password</Text>
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                placeholder="Minimum 8 characters"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />
            </>
          )}

          {statusMsg && <Text style={styles.infoText}>{statusMsg}</Text>}
          {error && <Text style={styles.errorText}>{error}</Text>}

          <Pressable
            accessibilityRole="button"
            onPress={step === 'request' ? handleRequestCode : handleReset}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>
              {step === 'request' ? 'Send Reset Code' : 'Update Password'}
            </Text>
          </Pressable>
        </View>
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
  title: { ...typography.h1, color: colors.textPrimary },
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
  infoText: { ...typography.label, color: colors.accentSuccess },
  errorText: { ...typography.label, color: colors.danger },
  primaryBtn: {
    minHeight: 52,
    borderRadius: radius.card,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  primaryBtnText: { ...typography.h3, color: colors.onPrimary, fontWeight: '700' },
});
