/**
 * CookSmart Authentication & Security Service.
 *
 * Security Practices (`auth-and-security` + `expo-data-fetching`):
 * - Salted cryptographic hashing via `expo-crypto` for local/offline mode.
 *   (Production backend must use Argon2id / bcrypt + server-signed short-lived JWTs.)
 * - Session persisted in `expo-secure-store` on iOS/Android and `sessionStorage` on web.
 * - Google OAuth2 uses Authorization Code + PKCE via `expo-auth-session/providers/google`.
 * - Zero hardcoded secrets or client secrets in source code.
 */

import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { userRepo, UserRecord } from '@/db/repositories';

const SESSION_KEY = 'cooksmart_session_email';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  authProvider: 'password' | 'google';
}

interface PendingReset {
  code: string;
  expiresAt: number;
}

const pendingResets = new Map<string, PendingReset>();

function toAuthUser(row: UserRecord): AuthUser {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    role: row.role,
    authProvider: row.auth_provider,
  };
}

async function generateSalt(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(16);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

async function saveSessionEmail(email: string | null): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      if (email) window.sessionStorage.setItem(SESSION_KEY, email);
      else window.sessionStorage.removeItem(SESSION_KEY);
    }
    return;
  }
  if (email) {
    await SecureStore.setItemAsync(SESSION_KEY, email);
  } else {
    await SecureStore.deleteItemAsync(SESSION_KEY);
  }
}

async function loadSessionEmail(): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage.getItem(SESSION_KEY);
    }
    return null;
  }
  return SecureStore.getItemAsync(SESSION_KEY);
}

export const authService = {
  async restoreSession(): Promise<AuthUser | null> {
    const email = await loadSessionEmail();
    if (!email) return null;
    const user = await userRepo.findByEmail(email);
    if (!user || user.is_active !== 1) return null;
    return toAuthUser(user);
  },

  async login(email: string, password: string): Promise<AuthUser> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error('Please enter both email and password.');
    }

    const user = await userRepo.findByEmail(cleanEmail);
    if (!user) {
      throw new Error('Invalid email or password.');
    }
    if (user.is_active !== 1) {
      throw new Error('This account has been deactivated by an administrator.');
    }
    if (user.auth_provider === 'google' && !user.password_hash) {
      throw new Error('This account uses Google Sign-In. Tap "Continue with Google".');
    }

    const computed = await hashPassword(password, user.password_salt);
    if (computed !== user.password_hash) {
      throw new Error('Invalid email or password.');
    }

    await saveSessionEmail(user.email);
    return toAuthUser(user);
  },

  /**
   * Local development helper when Google OAuth Client IDs are not yet configured in `.env`.
   * Only intended for `__DEV__` testing of the Google Login flow.
   */
  async signInWithGoogleDemo(email: string = 'chef.google@cooksmart.dev', displayName: string = 'Google Chef'): Promise<AuthUser> {
    const cleanEmail = email.trim().toLowerCase();
    let user = await userRepo.findByEmail(cleanEmail);
    if (!user) {
      const id = `google-demo-${Date.now()}`;
      await userRepo.create({
        id,
        email: cleanEmail,
        display_name: displayName,
        role: 'user',
        auth_provider: 'google',
        password_hash: '',
        password_salt: '',
      });
      user = await userRepo.findByEmail(cleanEmail);
    }
    if (!user || user.is_active !== 1) {
      throw new Error('This account is inactive.');
    }
    await saveSessionEmail(user.email);
    return toAuthUser(user);
  },

  async register(params: {
    email: string;
    password: string;
    displayName: string;
    role?: 'user' | 'admin';
  }): Promise<AuthUser> {
    const cleanEmail = params.email.trim().toLowerCase();
    const cleanName = params.displayName.trim();
    if (!cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    if (params.password.length < 8) {
      throw new Error('Password must be at least 8 characters.');
    }
    if (!cleanName) {
      throw new Error('Please enter your name.');
    }

    const existing = await userRepo.findByEmail(cleanEmail);
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    const salt = await generateSalt();
    const passwordHash = await hashPassword(params.password, salt);
    const id = `usr-${Date.now()}`;
    const role: 'user' | 'admin' = params.role === 'admin' ? 'admin' : 'user';

    await userRepo.create({
      id,
      email: cleanEmail,
      display_name: cleanName,
      role,
      auth_provider: 'password',
      password_hash: passwordHash,
      password_salt: salt,
    });

    await saveSessionEmail(cleanEmail);
    return {
      id,
      email: cleanEmail,
      displayName: cleanName,
      role,
      authProvider: 'password',
    };
  },

  async signInWithGoogleToken(accessToken: string): Promise<AuthUser> {
    const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      throw new Error('Could not verify Google account. Please try again.');
    }

    const profile = (await res.json()) as { email?: string; name?: string };
    const email = profile.email?.trim().toLowerCase();
    if (!email) {
      throw new Error('Google account did not return an email address.');
    }

    let user = await userRepo.findByEmail(email);
    if (!user) {
      const id = `google-${Date.now()}`;
      await userRepo.create({
        id,
        email,
        display_name: profile.name?.trim() || email.split('@')[0],
        role: 'user',
        auth_provider: 'google',
        password_hash: '',
        password_salt: '',
      });
      user = await userRepo.findByEmail(email);
    }

    if (!user || user.is_active !== 1) {
      throw new Error('This account is inactive.');
    }

    await saveSessionEmail(user.email);
    return toAuthUser(user);
  },

  /**
   * Local development helper when Google OAuth Client IDs are not yet configured in `.env`.
   * Only intended for `__DEV__` testing of the Google Login flow.
   */
  async signInWithGoogleDemo(email: string = 'chef.google@cooksmart.dev', displayName: string = 'Google Chef'): Promise<AuthUser> {
    const cleanEmail = email.trim().toLowerCase();
    let user = await userRepo.findByEmail(cleanEmail);
    if (!user) {
      const id = `google-demo-${Date.now()}`;
      await userRepo.create({
        id,
        email: cleanEmail,
        display_name: displayName,
        role: 'user',
        auth_provider: 'google',
        password_hash: '',
        password_salt: '',
      });
      user = await userRepo.findByEmail(cleanEmail);
    }
    if (!user || user.is_active !== 1) {
      throw new Error('This account is inactive.');
    }
    await saveSessionEmail(user.email);
    return toAuthUser(user);
  },

  async requestPasswordReset(email: string): Promise<{ message: string; devPreviewCode?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }

    const user = await userRepo.findByEmail(cleanEmail);
    // Security: Always return a non-enumerating success message.
    if (!user) {
      return {
        message: 'If an account exists for that email, a reset code has been sent.',
      };
    }

    const bytes = await Crypto.getRandomBytesAsync(3);
    const code = String(((bytes[0] << 16) | (bytes[1] << 8) | bytes[2]) % 1_000_000).padStart(
      6,
      '0',
    );
    pendingResets.set(cleanEmail, {
      code,
      expiresAt: Date.now() + 15 * 60 * 1000,
    });

    // If EXPO_PUBLIC_API_BASE_URL is configured, dispatch email via backend service here.
    const apiBase = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
    if (apiBase) {
      await fetch(`${apiBase}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      return {
        message: 'If an account exists for that email, a reset code has been sent.',
      };
    }

    // Local/dev mode: return preview code only in __DEV__ so developer can test without SMTP.
    return {
      message: 'Reset code generated (15 min expiry).',
      devPreviewCode: __DEV__ ? code : undefined,
    };
  },

  async confirmPasswordReset(email: string, code: string, newPassword: string): Promise<void> {
    const cleanEmail = email.trim().toLowerCase();
    const record = pendingResets.get(cleanEmail);
    if (!record || record.expiresAt < Date.now() || record.code !== code.trim()) {
      throw new Error('Invalid or expired verification code.');
    }
    if (newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters.');
    }

    const salt = await generateSalt();
    const hash = await hashPassword(newPassword, salt);
    await userRepo.updatePassword(cleanEmail, hash, salt);
    pendingResets.delete(cleanEmail);
  },

  async logout(): Promise<void> {
    await saveSessionEmail(null);
  },
};
