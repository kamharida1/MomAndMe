import NetInfo from '@react-native-community/netinfo';
import type { AuthError } from '@supabase/supabase-js';

export type AuthErrorCode =
  | 'invalid_credentials'
  | 'email_not_confirmed'
  | 'email_taken'
  | 'weak_password'
  | 'network'
  | 'rate_limited'
  | 'token_expired'
  | 'unknown';

export interface MappedAuthError {
  code: AuthErrorCode;
  title: string;
  message: string;
}

export async function ensureNetwork(): Promise<void> {
  const state = await NetInfo.fetch();
  if (!state.isConnected) {
    const error = new Error('No internet connection. Check your network and try again.') as Error & {
      code: AuthErrorCode;
    };
    error.code = 'network';
    throw error;
  }
}

export function mapAuthError(error: unknown): MappedAuthError {
  const message = error instanceof Error ? error.message : 'Something went wrong.';
  const lower = message.toLowerCase();
  const code = (error as { code?: string })?.code;

  if (code === 'network' || lower.includes('network') || lower.includes('fetch')) {
    return {
      code: 'network',
      title: 'Connection problem',
      message: 'Check your internet connection and try again.',
    };
  }

  if (lower.includes('email not confirmed') || lower.includes('email not verified')) {
    return {
      code: 'email_not_confirmed',
      title: 'Email not verified',
      message: 'Please verify your email before signing in.',
    };
  }

  if (lower.includes('invalid login') || lower.includes('invalid credentials')) {
    return {
      code: 'invalid_credentials',
      title: 'Sign in failed',
      message: 'Email or password is incorrect.',
    };
  }

  if (lower.includes('already registered') || lower.includes('user already registered')) {
    return {
      code: 'email_taken',
      title: 'Email already in use',
      message: 'An account with this email already exists. Try signing in.',
    };
  }

  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return {
      code: 'rate_limited',
      title: 'Too many attempts',
      message: 'Please wait a moment and try again.',
    };
  }

  if (lower.includes('token') && (lower.includes('expired') || lower.includes('invalid'))) {
    return {
      code: 'token_expired',
      title: 'Link expired',
      message: 'This reset link has expired. Request a new one.',
    };
  }

  if (lower.includes('password') && lower.includes('weak')) {
    return {
      code: 'weak_password',
      title: 'Weak password',
      message: 'Choose a stronger password with at least 8 characters.',
    };
  }

  return {
    code: 'unknown',
    title: 'Something went wrong',
    message,
  };
}

export function isAuthError(error: unknown): error is AuthError {
  return typeof error === 'object' && error !== null && 'message' in error;
}
