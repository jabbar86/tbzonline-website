import { headers } from 'next/headers';

/** Must match TURNSTILE_FIELD in components/turnstile.tsx. */
const TURNSTILE_FIELD = 'cf-turnstile-response';

/** Forwards the widget token to the API, which verifies it with Cloudflare. */
export function turnstileHeaders(formData: FormData): Record<string, string> {
  const token = String(formData.get(TURNSTILE_FIELD) ?? '');
  return token ? { 'x-turnstile-token': token } : {};
}

/**
 * The visitor's IP, so the API rate-limits per person rather than per
 * storefront server. Vercel sets x-forwarded-for; the first entry is the client.
 */
export async function clientIpHeaders(): Promise<Record<string, string>> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim();
  return ip ? { 'x-client-ip': ip } : {};
}
