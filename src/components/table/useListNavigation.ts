"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { listHref, type ListQuery } from "@/lib/listQuery";

// The URL is the list's state: every control replaces it, the server component
// refetches, and the old rows stay (dimmed via isPending) until the new ones land.
// Search is typed locally and committed after a 400ms pause; an outside change
// (Clear) resets the box.
export function useListNavigation<TSort extends string>(path: string, query: ListQuery<TSort>, defaultSort: TSort) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(query.q);
  const [syncedQ, setSyncedQ] = useState(query.q);
  if (syncedQ !== query.q) {
    setSyncedQ(query.q);
    setSearch(query.q);
  }

  function navigate(patch: Partial<ListQuery<TSort>>) {
    startTransition(() => router.replace(listHref(path, query, patch, defaultSort), { scroll: false }));
  }

  useEffect(() => {
    const q = search.trim();
    if (q === query.q) return;
    const t = setTimeout(() => navigate({ q, page: 1 } as Partial<ListQuery<TSort>>), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return { navigate, isPending, search, setSearch };
}
