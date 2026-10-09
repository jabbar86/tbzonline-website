/**
 * Admin-entered links are only rendered when they are a same-site path or an
 * http(s) URL, so a stored `javascript:` (or `/\evil.com`) link cannot run
 * script or slip off-site. Returns null for anything else.
 */
export function safeHref(url: string | null | undefined): string | null {
  const value = url?.trim() ?? '';
  if (!value || /[\\\x00-\x1f\x7f]/.test(value)) return null;
  if (value.startsWith('/')) return value.startsWith('//') ? null : value;

  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return value;
    }
  } catch {
    // fall through
  }

  return null;
}

/** An https link on instagram.com, or null. */
export function safeInstagramHref(url: string | null | undefined): string | null {
  const href = safeHref(url);
  if (!href || href.startsWith('/')) return null;
  const { protocol, hostname } = new URL(href);
  return protocol === 'https:' &&
    (hostname === 'instagram.com' || hostname.endsWith('.instagram.com'))
    ? href
    : null;
}
