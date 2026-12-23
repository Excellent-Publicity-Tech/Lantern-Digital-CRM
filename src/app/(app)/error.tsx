"use client";

import { useEffect } from "react";
import { CrmUnavailable } from "@/components/layout/CrmUnavailable";

// Catches anything a page didn't handle and keeps the sidebar and header around it.
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <CrmUnavailable onRetry={retry} className="bg-surface-sunken" />;
}
