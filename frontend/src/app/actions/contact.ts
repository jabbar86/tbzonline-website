'use server';

import { ApiError, publicFetch } from '@/lib/api';

export interface ContactState {
  error?: string;
  message?: string;
}

/** Must match TURNSTILE_FIELD in components/turnstile.tsx. */
const TURNSTILE_FIELD = 'cf-turnstile-response';

/** Sends the contact form to the store inbox through the API. */
export async function sendContactMessage(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const field = (key: string) => String(formData.get(key) ?? '').trim();
  const email = field('email');
  const message = field('message');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please enter a valid email.' };
  }
  if (message.length < 10) {
    return { error: 'Please write a slightly longer comment.' };
  }

  const token = field(TURNSTILE_FIELD);

  try {
    const result = await publicFetch<{ message: string }>('/store/contact', {
      method: 'POST',
      headers: token ? { 'x-turnstile-token': token } : {},
      body: JSON.stringify({
        email,
        message,
        ...(field('name') ? { name: field('name') } : {}),
        ...(field('phone') ? { phone: field('phone') } : {}),
      }),
    });
    return { message: result.message };
  } catch (error) {
    return {
      error:
        error instanceof ApiError
          ? error.message
          : 'We could not send your message. Please try again.',
    };
  }
}
