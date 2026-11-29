import type { ReactNode } from 'react';

/**
 * The counterpart to OrderCelebration for a payment that did not go through:
 * a muted red ring that draws itself, a cross, and a small shake, then the
 * words. No confetti. Pure CSS (see `.failed-*` and `.celebrate-*` in
 * globals.css); reduced-motion users see the finished mark, still.
 */
export function OrderFailed({
  title = 'Payment did not go through',
  orderNumber,
  children,
}: {
  title?: string;
  orderNumber?: string | null;
  children: ReactNode;
}) {
  return (
    <div
      role="status"
      className="mt-6 flex flex-col items-center border border-[#b0413e]/30 bg-canvas px-4 pt-7 pb-6 text-center"
    >
      <svg
        viewBox="0 0 64 64"
        className="celebrate-badge failed-badge size-16"
        aria-hidden
      >
        <circle cx="32" cy="32" r="30" fill="#f8e9e6" />
        <circle
          className="celebrate-ring"
          cx="32"
          cy="32"
          r="27"
          fill="none"
          stroke="#b0413e"
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength={1}
          transform="rotate(-90 32 32)"
        />
        <path
          className="celebrate-tick"
          d="M24 24l16 16"
          fill="none"
          stroke="#b0413e"
          strokeWidth="3.5"
          strokeLinecap="round"
          pathLength={1}
        />
        <path
          className="celebrate-tick failed-cross-2"
          d="M40 24L24 40"
          fill="none"
          stroke="#b0413e"
          strokeWidth="3.5"
          strokeLinecap="round"
          pathLength={1}
        />
      </svg>
      <h2 className="celebrate-text mt-4 font-display text-2xl sm:text-3xl">
        {title}
      </h2>
      {orderNumber ? (
        <p
          className="celebrate-text mt-1 text-xs font-semibold tracking-[0.16em] text-[#b0413e] uppercase"
          style={{ animationDelay: '0.85s' }}
        >
          {orderNumber}
        </p>
      ) : null}
      <div
        className="celebrate-text mt-3 max-w-md text-sm text-ink-soft"
        style={{ animationDelay: '0.95s' }}
      >
        {children}
      </div>
    </div>
  );
}
