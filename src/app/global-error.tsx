"use client";

import "./globals.css";

// Last-resort fallback when the root layout itself fails; it renders its own document.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-svh items-center justify-center bg-background p-6 font-sans text-foreground antialiased">
        <title>Lantern Digital</title>
        <div role="alert" className="flex max-w-md flex-col items-center gap-3 rounded-xl border bg-card px-8 py-10 text-center">
          <h1 className="text-base font-semibold">Unable to fetch data from the CRM</h1>
          <p className="text-sm text-muted-foreground">Something went wrong while loading Lantern Digital. Try again in a moment.</p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Refresh
          </button>
        </div>
      </body>
    </html>
  );
}
