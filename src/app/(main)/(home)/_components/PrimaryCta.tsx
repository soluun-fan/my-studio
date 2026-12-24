import Link from "next/link";
import { ArrowRight } from "lucide-react";

type PrimaryCtaProps = {
  label: string;
  /** Where on the page it sits, for `data-cta` (clicks are counted by it). */
  place: string;
  /** "light": the white block on the dark sections; "dark": the black block on paper. */
  tone?: "light" | "dark";
  className?: string;
};

/** The page's one main call to action, into the studio: "Get your free pattern →". */
export default function PrimaryCta({ label, place, tone = "light", className = "" }: PrimaryCtaProps) {
  const colours = tone === "light" ? "bg-white text-onyx hover:bg-white" : "bg-onyx text-white hover:bg-[#3a3a3a]";
  return (
    <Link href="/studio" data-cta={place} className={`group flex h-12 items-center justify-center gap-3 px-8 text-[15px] font-semibold transition ${colours} ${className}`}>
      {label}
      <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
