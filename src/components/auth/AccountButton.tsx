"use client";

import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { isClerkConfigured } from "@/lib/auth/isClerkConfigured";
import { useInAppBrowser } from "@/lib/auth/useInAppBrowser";

type AccountButtonProps = { label: string; className?: string };

/** Clerk 7 (Core 3): `Show` replaces `SignedIn` / `SignedOut`, which now throw.
 * Sign in (a Clerk window over the page) when signed out; the account's picture and menu when signed in. Nothing without Clerk.
 * Inside Instagram or Facebook it goes to the sign-in page instead, which says how to open a browser Google accepts. */
export default function AccountButton({ label, className }: AccountButtonProps) {
  const inAppBrowser = useInAppBrowser();
  if (!isClerkConfigured) return null;
  return (
    <>
      <Show when="signed-out">
        <SignInButton mode={inAppBrowser ? "redirect" : "modal"}>
          <button type="button" className={className ?? "flex h-8 items-center rounded-full border border-white/60 px-4 text-[13px] font-semibold text-white transition hover:border-white hover:bg-white/15"}>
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
