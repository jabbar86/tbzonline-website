'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { PASSWORD_RULES } from '@/lib/password';

export function PasswordField({
  id,
  name,
  label,
  autoComplete = 'new-password',
  error,
  showRules = false,
  onValueChange,
}: {
  id: string;
  name: string;
  label: string;
  autoComplete?: string;
  error?: string;
  showRules?: boolean;
  onValueChange?: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState('');

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-xs font-semibold tracking-wide uppercase"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          minLength={8}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            onValueChange?.(event.target.value);
          }}
          aria-invalid={error ? true : undefined}
          className={`h-11 w-full border bg-white px-3 pr-11 text-sm font-normal outline-none ${
            error ? 'border-red-600' : 'border-border-subtle'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((open) => !open)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-muted hover:text-ink"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden />
          ) : (
            <Eye className="size-4" aria-hidden />
          )}
        </button>
      </div>
      {error ? (
        <p className="text-xs font-normal normal-case text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      {showRules ? (
        <ul className="flex flex-col gap-1 text-xs font-normal normal-case">
          {PASSWORD_RULES.map((rule) => {
            const passed = rule.test(value);
            return (
              <li
                key={rule.id}
                className={passed ? 'text-emerald-700' : 'text-ink-muted'}
              >
                {passed ? '✓' : '○'} {rule.label}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
