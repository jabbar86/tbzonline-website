export const SESSION_COOKIE = 'tbz_customer_session';
export const SESSION_MAX_AGE = 60 * 60 * 12;

export function apiBaseUrl(): string {
  return process.env.API_URL ?? 'http://localhost:3001';
}
