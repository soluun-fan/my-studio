import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import InAppBrowserNotice from "@/components/auth/InAppBrowserNotice";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";

export const metadata: Metadata = { robots: { index: false } };

/** Clerk's sign-up window on its own page, reached from the sign-in page's "create an account" link. Inside Instagram or Facebook a notice above it says how to reach a real browser, where Google lets people sign in. */
export default async function SignUpPage() {
  const text = getDictionary(await getLocale()).account.inAppBrowser;
  return (
    <main className="uran flex min-h-svh flex-col items-center justify-center gap-4 bg-black px-4 py-10">
      <InAppBrowserNotice text={text} />
      <SignUp />
    </main>
  );
}
