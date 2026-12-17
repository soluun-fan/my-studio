import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false } };

/** Clerk's sign-in window on its own page: where the proxy sends a signed-out visitor who opens the studio. */
export default function SignInPage() {
  return (
    <main className="uran flex min-h-svh items-center justify-center bg-black px-4 py-10">
      <SignIn />
    </main>
  );
}
