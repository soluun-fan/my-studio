"use client";

import { useAuth } from "@clerk/nextjs";
import type { Dictionary } from "@/types/i18n";
import VisitCounter from "./VisitCounter";

/** `VisitCounter` with Clerk's session, once it is known who is signed in; a signed-out visitor is asked before signing in (D-100). */
export default function MemberVisitCounter({ text }: { text: Dictionary["onboarding"] }) {
  const { isLoaded, userId } = useAuth();
  if (!isLoaded) return null;
  return <VisitCounter userId={userId ?? null} text={text} asksVisitors />;
}
