import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false } };

/** Clerk's sign-up window on its own page, reached from the sign-in page's "create an account" link. */
export default function SignUpPage() {
  return (
    <main className="uran flex min-h-svh items-center justify-center bg-black px-4 py-10">
      <SignUp />
    </main>
  );
}
