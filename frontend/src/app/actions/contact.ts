'use server';

import { ApiError, apiFetch } from '@/lib/api';
import { clientIpHeaders, turnstileHeaders } from '@/lib/request-headers';

export interface ContactState {
  error?: string;
  message?: string;
}

/**
 * Sends the contact form to the store inbox through the API. A signed-in
 * customer is replied to at their account email; a guest gives the email
 * to reply to and passes the captcha.
 */
export async function sendContactMessage(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const field = (key: string) => String(formData.get(key) ?? '').trim();
  const message = field('message');

  const guest = formData.get('guest') === '1';

  if (message.length < 10) {
    return { error: 'Please write a slightly longer comment.' };
  }
  if (guest && field('name').length < 2) {
    return { error: 'Please enter your name.' };
  }
  if (guest && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field('email'))) {
    return { error: 'Enter a valid email address so we can reply.' };
  }

  try {
    const result = await apiFetch<{ message: string }>(
      guest ? '/store/contact/guest' : '/store/contact',
      {
        method: 'POST',
        headers: guest
          ? { ...turnstileHeaders(formData), ...(await clientIpHeaders()) }
          : await clientIpHeaders(),
        body: JSON.stringify({
          message,
          ...(field('name') ? { name: field('name') } : {}),
          ...(guest ? { email: field('email') } : {}),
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
