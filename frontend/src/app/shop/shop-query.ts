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
