/** Matches Supabase Auth recommended password strength. */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_SYMBOLS = "!@#$%^&*()_+-=[]{};':\"|<>?,./`~";

export const PASSWORD_RULES = [
  {
    id: 'length',
    label: `At least ${PASSWORD_MIN_LENGTH} characters`,
    test: (value: string) => value.length >= PASSWORD_MIN_LENGTH,
  },
  {
    id: 'lower',
    label: 'One lowercase letter',
    test: (value: string) => /[a-z]/.test(value),
  },
  {
    id: 'upper',
    label: 'One uppercase letter',
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    id: 'digit',
    label: 'One number',
    test: (value: string) => /\d/.test(value),
  },
  {
    id: 'symbol',
    label: 'One symbol',
    test: (value: string) => /[!@#$%^&*()_+\-=[\]{};':"\\|<>?,./`~]/.test(value),
  },
] as const;

export function passwordIssues(value: string): string[] {
  return PASSWORD_RULES.filter((rule) => !rule.test(value)).map(
    (rule) => rule.label,
  );
}

export function passwordError(value: string): string | undefined {
  const issues = passwordIssues(value);
  if (issues.length === 0) return undefined;
  return `Use ${PASSWORD_MIN_LENGTH}+ characters with uppercase, lowercase, a number, and a symbol.`;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function isValidPhone(value: string): boolean {
  if (!value) return true;
  return /^\+?[0-9]{8,15}$/.test(value.replace(/[\s-]/g, ''));
}
