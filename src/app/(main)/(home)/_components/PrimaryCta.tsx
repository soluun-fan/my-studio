import Link from "next/link";
import { ArrowRight } from "lucide-react";

type PrimaryCtaProps = {
  label: string;
  /** Where on the page it sits, for `data-cta` (clicks are counted by it). */
  place: string;
  /** "light": the ivory block on the dark sections; "dark": the ink block on paper. */
  tone?: "light" | "dark";
  className?: string;
};

/** The page's one main call to action, into the studio: "Get your free pattern →". */
export default function PrimaryCta({ label, place, tone = "light", className = "" }: PrimaryCtaProps) {
  const colours = tone === "light" ? "bg-ivory text-ink-black hover:bg-white" : "bg-ink-black text-ivory hover:bg-burgundy";
  return (
    <Link href="/studio" data-cta={place} className={`group flex h-12 items-center justify-center gap-3 px-8 text-[12px] font-semibold tracking-[0.2em] uppercase transition ${colours} ${className}`}>
      {label}
      <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
