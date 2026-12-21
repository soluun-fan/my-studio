import { Ellipsis, School, Users } from "lucide-react";
import type { MemberSource } from "@/types/onboarding";

const ICONS = { friend: Users, school: School, other: Ellipsis };
/** One-colour line drawings of the four networks (the icon library has no company marks). */
const NETWORKS = {
  instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM17.5 6.5h.01",
  facebook: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",
  tiktok: "M9.5 11.5a4.75 4.75 0 1 0 4.75 4.75V2.5a5.5 5.5 0 0 0 5.5 5.5",
  youtube: "M6 5h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4zM10 9l5 3-5 3z",
};

/** A small picture for each place somebody can have heard of Uran. */
export default function SourceIcon({ source }: { source: MemberSource }) {
  if (source === "friend" || source === "school" || source === "other") {
    const Icon = ICONS[source];
    return <Icon className="size-5" strokeWidth={1.75} aria-hidden />;
  }
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={NETWORKS[source]} />
    </svg>
  );
}
