import { Suspense } from "react";
import Image from "next/image";
import { workspace } from "@/lib/brand";
import { LoginForm } from "./LoginForm";

// Centred card on the CRM's sunken plane, like the CRM's own sign-in.
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-sunken p-4">
      <div className="w-full max-w-sm rounded-xl border bg-card p-8 text-card-foreground shadow-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <Image src="/assets/logo.png" alt={workspace.org} width={40} height={40} className="size-10 object-contain" priority />
          <div className="space-y-1">
            <h1 className="text-lg font-semibold">Sign in to {workspace.name}</h1>
            <p className="text-sm text-muted-foreground">Portal leads from {workspace.org}</p>
          </div>
        </div>
        <Suspense fallback={<LoginForm />}>
          <LoginFormWithNext searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function LoginFormWithNext({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : undefined} />;
}
