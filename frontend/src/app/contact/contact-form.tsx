'use client';

import { useState } from 'react';

const LIMITS = {
  name: 80,
  email: 254,
  phone: 20,
  message: 2000,
};

export function ContactForm({ to }: { to: string }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (sent) {
    return (
      <p className="border border-border-subtle bg-surface-warm px-4 py-5 text-sm text-ink-soft">
        Your email app should open with the message ready to send. If it does
        not, write to us at{' '}
        <a href={`mailto:${to}`} className="text-accent-ink underline">
          {to}
        </a>
        .
      </p>
    );
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);

        const data = new FormData(event.currentTarget);
        const name = String(data.get('name') ?? '').trim();
        const email = String(data.get('email') ?? '').trim();
        const phone = String(data.get('phone') ?? '').trim();
        const message = String(data.get('message') ?? '').trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setError('Please enter a valid email.');
          return;
        }
        if (message.length < 10) {
          setError('Please write a slightly longer comment.');
          return;
        }

        const body = [
          message,
          '',
          name ? `Name: ${name}` : '',
          `Email: ${email}`,
          phone ? `Phone: ${phone}` : '',
        ]
          .filter(Boolean)
          .join('\n');

        window.location.href = `mailto:${to}?subject=${encodeURIComponent(
          `TBZ Online enquiry${name ? ` from ${name}` : ''}`,
        )}&body=${encodeURIComponent(body)}`;
        setSent(true);
      }}
    >
      <Field
        id="name"
        name="name"
        label="Name"
        autoComplete="name"
        maxLength={LIMITS.name}
      />
      <Field
        id="phone"
        name="phone"
        type="tel"
        label="Phone Number"
        autoComplete="tel"
        maxLength={LIMITS.phone}
      />
      <Field
        id="email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        maxLength={LIMITS.email}
      />
      <label className="flex flex-col gap-1.5 text-sm text-ink">
        <span>
          Comment <span className="text-red-600">*</span>
        </span>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          minLength={10}
          maxLength={LIMITS.message}
          className="rounded-sm border border-border-subtle bg-white px-3 py-2.5 text-sm font-normal"
        />
      </label>
      {error ? (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        className="h-11 w-fit bg-ink px-8 text-xs font-semibold tracking-[0.16em] text-white uppercase"
      >
        Send
      </button>
    </form>
  );
}

function Field({
  id,
  name,
  label,
  type = 'text',
  autoComplete,
  required,
  maxLength,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  maxLength?: number;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm text-ink">
      <span>
        {label}
        {required ? <span className="text-red-600"> *</span> : null}
      </span>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        maxLength={maxLength}
        className="h-11 rounded-sm border border-border-subtle bg-white px-3 text-sm font-normal"
      />
    </label>
  );
}
