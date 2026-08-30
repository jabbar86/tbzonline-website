'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { useState } from 'react';

export function ShopSearch() {
  const router = useRouter();
  const params = useSearchParams();
  const [value, setValue] = useState(params.get('search') ?? '');

  return (
    <form
      className="flex h-11 items-center gap-2 border border-border-subtle bg-white px-3"
      onSubmit={(event) => {
        event.preventDefault();
        const next = new URLSearchParams(params.toString());
        const term = value.trim();
        if (term) next.set('search', term);
        else next.delete('search');
        next.delete('page');
        router.push(`/shop?${next.toString()}`);
      }}
    >
      <Search className="size-4 shrink-0 text-ink-muted" />
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search products"
        className="w-full bg-transparent text-sm outline-none"
      />
    </form>
  );
}
