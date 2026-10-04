'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';

/** Form field the widget writes its token into; the server actions read it. */
export const TURNSTILE_FIELD = 'cf-turnstile-response';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

interface TurnstileApi {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      'response-field-name': string;
      theme?: 'light' | 'dark' | 'auto';
      size?: 'normal' | 'flexible' | 'compact';
    },
  ): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/**
 * Cloudflare Turnstile check, placed inside a form. Renders nothing when no
 * site key is configured, matching the API, which skips the check without a
 * secret.
 *
 * A token is single-use, so pass the action state as `resetKey`: each server
 * response gets a fresh challenge for the next attempt.
 */
export function Turnstile({ resetKey }: { resetKey?: unknown }) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [ready, setReady] = useState(
    () => typeof window !== 'undefined' && Boolean(window.turnstile),
  );

  useEffect(() => {
    if (!SITE_KEY || !ready || !container.current || !window.turnstile) return;

    widgetId.current = window.turnstile.render(container.current, {
      sitekey: SITE_KEY,
      'response-field-name': TURNSTILE_FIELD,
      theme: 'light',
      size: 'flexible',
    });

    return () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [ready]);

  useEffect(() => {
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, [resetKey]);

  if (!SITE_KEY) return null;

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      <div ref={container} className="min-h-[65px]" />
    </>
  );
}
