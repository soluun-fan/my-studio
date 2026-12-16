"use client";

import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { isClerkConfigured } from "@/lib/auth/isClerkConfigured";

type AccountButtonProps = { label: string; className?: string };

/** Clerk 7 (Core 3): `Show` replaces `SignedIn` / `SignedOut`, which now throw.
 * Sign in (a Clerk window over the page) when signed out; the account's picture and menu when signed in. Nothing without Clerk. */
export default function AccountButton({ label, className }: AccountButtonProps) {
  if (!isClerkConfigured) return null;
  return (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal">
          <button type="button" className={className ?? "flex h-8 items-center rounded-full px-3 text-[13px] font-medium text-white/80 transition hover:bg-white/10 hover:text-white"}>
            {label}
          </button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </>
  );
}
