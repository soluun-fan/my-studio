import Link from "next/link";
import { ArrowRight } from "lucide-react";

type PrimaryCtaProps = {
  label: string;
  /** Where on the page it sits, for `data-cta` (clicks are counted by it). */
  place: string;
  /** "light": the ivory pill on black; "dark": the burgundy pill on ivory paper. */
  tone?: "light" | "dark";
  className?: string;
};

/** The page's one main call to action, into the studio: "Get your free pattern →". */
export default function PrimaryCta({ label, place, tone = "light", className = "" }: PrimaryCtaProps) {
  const colours = tone === "light" ? "bg-ivory text-ink-black hover:bg-white" : "bg-burgundy text-ivory hover:brightness-110";
  return (
    <Link href="/studio" data-cta={place} className={`group flex h-12 items-center justify-center gap-2 rounded-full px-7 text-[14px] font-semibold transition ${colours} ${className}`}>
      {label}
      <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
