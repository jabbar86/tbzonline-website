'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { ApiError, apiFetch, publicFetch } from '@/lib/api';
import {
  isValidEmail,
  isValidPhone,
  passwordError,
} from '@/lib/password';
import { SESSION_COOKIE, SESSION_MAX_AGE, apiBaseUrl } from '@/lib/session';
import type { AuthResponse } from '@/lib/types';

/** Must match TURNSTILE_FIELD in components/turnstile.tsx. */
const TURNSTILE_FIELD = 'cf-turnstile-response';

/** Forwards the widget token to the API, which verifies it with Cloudflare. */
function turnstileHeaders(formData: FormData): Record<string, string> {
  const token = String(formData.get(TURNSTILE_FIELD) ?? '');
  return token ? { 'x-turnstile-token': token } : {};
}

/**
 * The visitor's IP, so the API rate-limits per person rather than per
 * storefront server. Vercel sets x-forwarded-for; the first entry is the client.
 */
async function clientIpHeaders(): Promise<Record<string, string>> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim();
  return ip ? { 'x-client-ip': ip } : {};
}

export interface AuthState {
  error?: string;
  message?: string;
  email?: string;
  resetUrl?: string;
  fieldErrors?: {
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
    confirmPassword?: string;
  };
}

/**
 * Only same-site paths, so ?next cannot bounce people to another site.
 * Resolving against a dummy origin catches `//evil.com`, and backslashes and
 * control characters are refused outright because browsers treat `/\evil.com`
 * as protocol-relative.
 */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === 'string' ? value : '';
  if (!next || /[\\\x00-\x1f\x7f]/.test(next)) return '/';
  try {
    const url = new URL(next, 'http://local.invalid');
    if (url.origin !== 'http://local.invalid') return '/';
    return url.pathname + url.search + url.hash;
  } catch {
    return '/';
  }
}

async function authenticate(
  path: string,
  body: Record<string, string>,
  next = '/',
  extraHeaders: Record<string, string> = {},
): Promise<AuthState> {
  try {
    const response = await fetch(`${apiBaseUrl()}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(await clientIpHeaders()),
        ...extraHeaders,
      },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    const payload = (await response.json().catch(() => ({}))) as AuthResponse & {
      message?: string | string[];
    };

    if (!response.ok) {
      const message = Array.isArray(payload.message)
        ? payload.message.join(', ')
        : payload.message;
      return { error: message ?? 'Unable to continue.' };
    }

    (await cookies()).set(SESSION_COOKIE, payload.accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: SESSION_MAX_AGE,
      path: '/',
    });
  } catch {
    return { error: 'Unable to reach the store right now.' };
  }

  redirect(next);
}

export async function register(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const fullName = String(formData.get('fullName') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const phone = String(formData.get('phone') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const confirmPassword = String(formData.get('confirmPassword') ?? '');
  const fieldErrors: NonNullable<AuthState['fieldErrors']> = {};

  if (fullName.length < 2) {
    fieldErrors.fullName = 'Enter your full name.';
  }
  if (!isValidEmail(email)) {
    fieldErrors.email = 'Enter a valid email address.';
  }
  if (!isValidPhone(phone)) {
    fieldErrors.phone = 'Enter a valid phone number.';
  }
  const weak = passwordError(password);
  if (weak) fieldErrors.password = weak;
  if (password !== confirmPassword) {
    fieldErrors.confirmPassword = 'Passwords do not match.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  try {
    const result = await publicFetch<AuthState>('/store/auth/register', {
      method: 'POST',
      headers: {
        ...(await clientIpHeaders()),
        ...turnstileHeaders(formData),
      },
      body: JSON.stringify({
        email,
        password,
        confirmPassword,
        fullName,
        ...(phone ? { phone } : {}),
      }),
    });
    return {
      message: result.message,
      email,
    };
  } catch (error) {
    return {
      error: error instanceof ApiError ? error.message : 'Unable to continue.',
    };
  }
}

export async function verifyEmail(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  try {
    const result = await publicFetch<AuthState>('/store/auth/verify-email', {
      method: 'POST',
      headers: await clientIpHeaders(),
      body: JSON.stringify(
        compact({
          tokenHash: String(formData.get('tokenHash') ?? ''),
          type: String(formData.get('type') ?? ''),
          token: String(formData.get('token') ?? ''),
          email: String(formData.get('email') ?? ''),
          accessToken: String(formData.get('accessToken') ?? ''),
        }),
      ),
    });
    return { message: result.message };
  } catch (error) {
    return {
      error: error instanceof ApiError ? error.message : 'Unable to continue.',
    };
  }
}

export async function resendVerification(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  try {
    const result = await publicFetch<AuthState>(
      '/store/auth/resend-verification',
      {
        method: 'POST',
        headers: {
        ...(await clientIpHeaders()),
        ...turnstileHeaders(formData),
      },
        body: JSON.stringify({
          email: String(formData.get('email') ?? '').trim(),
        }),
      },
    );
    return { message: result.message };
  } catch (error) {
    return {
      error: error instanceof ApiError ? error.message : 'Unable to continue.',
    };
  }
}

export async function login(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  return authenticate(
    '/store/auth/login',
    {
      email: String(formData.get('email') ?? '').trim(),
      password: String(formData.get('password') ?? ''),
    },
    safeNext(formData.get('next')),
    turnstileHeaders(formData),
  );
}

export async function logout() {
  // Ends the session on the server too, so a copied token stops working.
  // Best effort: the cookie is cleared regardless.
  await apiFetch('/store/auth/logout', { method: 'POST' }, { authRedirect: false }).catch(
    () => undefined,
  );
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/');
}

export async function forgotPassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  try {
    const result = await publicFetch<AuthState>('/store/auth/forgot-password', {
      method: 'POST',
      headers: {
        ...(await clientIpHeaders()),
        ...turnstileHeaders(formData),
      },
      body: JSON.stringify({
        email: String(formData.get('email') ?? '').trim(),
      }),
    });
    return {
      message: result.message,
      resetUrl: result.resetUrl,
    };
  } catch (error) {
    return {
      error: error instanceof ApiError ? error.message : 'Unable to continue.',
    };
  }
}

export async function resetPassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const password = String(formData.get('password') ?? '');
  const confirmPassword = String(formData.get('confirmPassword') ?? '');
  const fieldErrors: NonNullable<AuthState['fieldErrors']> = {};
  const weak = passwordError(password);
  if (weak) fieldErrors.password = weak;
  if (password !== confirmPassword) {
    fieldErrors.confirmPassword = 'Passwords do not match.';
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  try {
    const result = await publicFetch<AuthState>('/store/auth/reset-password', {
      method: 'POST',
      headers: await clientIpHeaders(),
      body: JSON.stringify({
        ...compact({
          token: String(formData.get('token') ?? ''),
          accessToken: String(formData.get('accessToken') ?? ''),
        }),
        password,
        confirmPassword,
      }),
    });
    return { message: result.message };
  } catch (error) {
    return {
      error: error instanceof ApiError ? error.message : 'Unable to continue.',
    };
  }
}

function compact(values: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value.length > 0),
  );
}
