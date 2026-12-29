'use client';

import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Stop a little before the gateway does, so nobody pays into an expired order. */
const SAFETY_MS = 30_000;

/** The bar's height: 44px of text plus the 4px progress line. */
const BAR_PX = 48;

const TOP = `calc(${BAR_PX}px + env(safe-area-inset-top, 0px))`;
const HEIGHT = `calc(100dvh - ${BAR_PX}px - env(safe-area-inset-top, 0px))`;

/**
 * Cashfree's pop-up is a full-screen #cashfree-modal-container at the top
 * stacking level, injected after the page, and positioned with inline
 * !important styles that no stylesheet can override. While the bar shows,
 * those inline styles are adjusted so the pop-up starts below it. Razorpay's
 * .razorpay-container is full-screen the same way and gets the same.
 */
function makeRoom(): () => void {
  const fit = () => {
    const containers = [
      document.getElementById('cashfree-modal-container'),
      document.querySelector<HTMLElement>('.razorpay-container'),
    ];
    for (const container of containers) {
      if (!container) continue;
      if (container.style.getPropertyValue('top') !== TOP) {
        container.style.setProperty('top', TOP, 'important');
      }
      if (container.style.getPropertyValue('height') !== HEIGHT) {
        container.style.setProperty('height', HEIGHT, 'important');
      }
    }
  };
  fit();
  // The container appears (and may be restyled) after the pop-up opens.
  const observer = new MutationObserver(fit);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style'],
  });
  return () => observer.disconnect();
}

/**
 * Shown above Cashfree's payment pop-up: how long is left to pay before the
 * order expires. Sits above the pop-up's backdrop so it stays readable.
 */
export function PaymentCountdown({
  expiresAt,
  totalMs,
  orderNumber,
  onExpire,
}: {
  expiresAt: number;
  totalMs: number;
  orderNumber: string;
  onExpire: () => void;
}) {
  const deadline = expiresAt - SAFETY_MS;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => makeRoom(), []);

  const left = Math.max(0, deadline - now);
  useEffect(() => {
    if (left === 0) onExpire();
  }, [left, onExpire]);

  const minutes = Math.floor(left / 60_000);
  const seconds = Math.floor((left % 60_000) / 1000);
  const urgent = left < 2 * 60_000;
  const share = Math.max(0, Math.min(1, left / Math.max(1, totalMs - SAFETY_MS)));

  return (
    <div
      role="timer"
      aria-live="off"
      // Above Cashfree's pop-up, whatever stacking it uses.
      style={{ zIndex: 2147483647 }}
      className="fixed inset-x-0 top-0 pt-[env(safe-area-inset-top,0px)]"
    >
      <div
        className={`flex h-11 items-center justify-center gap-2 px-4 text-sm text-white ${
          urgent ? 'bg-red-700' : 'bg-ink'
        }`}
      >
        <Clock className="size-4 shrink-0" aria-hidden />
        <span>
          Complete your payment in{' '}
          <strong className="tabular-nums">
            {minutes}:{String(seconds).padStart(2, '0')}
          </strong>
          <span className="hidden sm:inline"> · Order {orderNumber}</span>
        </span>
      </div>
      <div className="h-1 bg-ink/20">
        <div
          className={`h-full transition-[width] duration-1000 ease-linear ${urgent ? 'bg-red-400' : 'bg-accent'}`}
          style={{ width: `${share * 100}%` }}
        />
      </div>
    </div>
  );
}
