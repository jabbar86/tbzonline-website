'use server';

import { headers } from 'next/headers';
import { ApiError, apiFetch } from '@/lib/api';

export interface ContactState {
  error?: string;
  message?: string;
}

/**
 * Sends the contact form to the store inbox through the API. Signed-in
 * customers only: the API replies to the account's email, so none is sent.
 */
export async function sendContactMessage(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const field = (key: string) => String(formData.get(key) ?? '').trim();
  const message = field('message');

  if (message.length < 10) {
    return { error: 'Please write a slightly longer comment.' };
  }

  try {
    const result = await apiFetch<{ message: string }>(
      '/store/contact',
      {
        method: 'POST',
        headers: await clientIpHeaders(),
        body: JSON.stringify({
          message,
          ...(field('name') ? { name: field('name') } : {}),
          ...(field('phone') ? { phone: field('phone') } : {}),
        }),
      },
      { authRedirect: false },
    );
    return { message: result.message };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return { error: 'Your session has expired. Please sign in again.' };
    }
    return {
      error:
        error instanceof ApiError
          ? error.message
          : 'We could not send your message. Please try again.',
    };
  }
}

/** The visitor's IP, for the API's per-IP limit on contact messages. */
async function clientIpHeaders(): Promise<Record<string, string>> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim();
  return ip ? { 'x-client-ip': ip } : {};
}
