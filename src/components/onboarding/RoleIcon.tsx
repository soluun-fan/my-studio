import { Ellipsis, GraduationCap, PenTool, Scissors, Spool } from "lucide-react";
import type { MemberRole } from "@/types/onboarding";

const ICONS = { designer: PenTool, tailor: Scissors, student: GraduationCap, hobbyist: Spool, other: Ellipsis } satisfies Record<MemberRole, unknown>;

/** A small picture for each answer to "what best describes you?". */
export default function RoleIcon({ role }: { role: MemberRole }) {
  const Icon = ICONS[role];
  return <Icon className="size-5" strokeWidth={1.75} aria-hidden />;
}
