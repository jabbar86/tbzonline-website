export function shopHref(
  current: URLSearchParams,
  patch: Record<string, string | null>,
): string {
  const next = new URLSearchParams(current.toString());

  for (const [key, value] of Object.entries(patch)) {
    if (value == null || value === '') next.delete(key);
    else next.set(key, value);
  }

  const resetsPage = [
    'search',
    'category',
    'color',
    'size',
    'featured',
    'sale',
    'sort',
    'limit',
  ];
  if (resetsPage.some((key) => key in patch) && !('page' in patch)) {
    next.delete('page');
  }

  const query = next.toString();
  return query ? `/shop?${query}` : '/shop';
}

export function paramsFromRecord(
  params: Record<string, string | string[] | undefined>,
): URLSearchParams {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === 'string' && value) query.set(key, value);
  }
  return query;
}

/** The choices ticked in a multi-choice filter: "Black,Maroon" -> [...]. */
export function listParam(params: URLSearchParams, key: string): string[] {
  return (params.get(key) ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

export function inList(params: URLSearchParams, key: string, value: string): boolean {
  return listParam(params, key).some(
    (item) => item.toLowerCase() === value.toLowerCase(),
  );
}

/**
 * Link that ticks or unticks one choice in a multi-choice filter. Choices
 * in one filter are alternatives (Black or Maroon), so ticking adds to the
 * list rather than replacing it.
 */
export function toggleHref(
  params: URLSearchParams,
  key: string,
  value: string,
): string {
  const current = listParam(params, key);
  const next = inList(params, key, value)
    ? current.filter((item) => item.toLowerCase() !== value.toLowerCase())
    : [...current, value];
  return shopHref(params, { [key]: next.length ? next.join(',') : null });
}
