import type { CSSProperties, ReactNode } from 'react';

/** The shop's golds plus ink, so the burst reads as part of the brand. */
const COLOURS = ['#c4956b', '#8a5f35', '#e2c29f', '#1a1a1a', '#d9b48c'];
const PIECES = 28;

/**
 * Confetti pieces fanned evenly round the circle with a little fixed jitter,
 * so the burst looks scattered but renders the same on server and client.
 */
const CONFETTI = Array.from({ length: PIECES }, (_, i) => {
  const jitter = ((i * 37) % 11) / 11; // 0..1, deterministic
  const angle = (i / PIECES) * Math.PI * 2 + jitter * 0.4;
  const distance = 70 + jitter * 80;
  const round = i % 3 === 0;
  return {
    '--x': `${Math.round(Math.cos(angle) * distance)}px`,
    '--y': `${Math.round(Math.sin(angle) * distance)}px`,
    '--r': `${Math.round((jitter - 0.5) * 720)}deg`,
    '--d': `${Math.round(jitter * 120)}ms`,
    '--c': COLOURS[i % COLOURS.length],
    width: round ? 7 : 5,
    height: round ? 7 : 10,
    borderRadius: round ? '9999px' : '1px',
  } as CSSProperties;
});

/**
 * Shown once, on the order page a customer lands on straight after paying:
 * a gold tick that draws itself, a short burst of confetti, and the heading.
 * Pure CSS (see `.celebrate-*` in globals.css), so nothing to download and
 * nothing to hydrate; reduced-motion users get the finished tick, no burst.
 */
export function OrderCelebration({
  orderNumber,
  children,
}: {
  orderNumber: string;
  children: ReactNode;
}) {
  return (
    <div
      role="status"
      className="mt-4 flex flex-col items-center border border-accent-ink/30 bg-canvas px-4 pt-8 pb-6 text-center"
    >
      <div className="relative size-20">
        <div className="celebrate-burst" aria-hidden>
          {CONFETTI.map((style, i) => (
            <span key={i} style={style} />
          ))}
        </div>
        <svg
          viewBox="0 0 64 64"
          className="celebrate-badge relative size-20"
          aria-hidden
        >
          <circle cx="32" cy="32" r="30" fill="#f5ede3" />
          <circle
            className="celebrate-ring"
            cx="32"
            cy="32"
            r="27"
            fill="none"
            stroke="#8a5f35"
            strokeWidth="2.5"
            strokeLinecap="round"
            pathLength={1}
            transform="rotate(-90 32 32)"
          />
          <path
            className="celebrate-tick"
            d="M21 33.5l7.5 7.5L44 25"
            fill="none"
            stroke="#8a5f35"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
          />
        </svg>
      </div>
      <h2 className="celebrate-text mt-5 font-display text-3xl sm:text-4xl">
        Order placed
      </h2>
      <p
        className="celebrate-text mt-1 text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
        style={{ animationDelay: '0.85s' }}
      >
        {orderNumber}
      </p>
      <p
        className="celebrate-text mt-4 max-w-md text-sm text-ink-soft"
        style={{ animationDelay: '0.95s' }}
      >
        {children}
      </p>
    </div>
  );
}
