import IllustrationSvg from "./IllustrationSvg";

/** Dressmaker's dummy on a stand, with a tape round the waist. */
export default function DressFormIcon({ className }: { className?: string }) {
  return (
    <IllustrationSvg className={className}>
      <path d="M32 48 V58 M22 59 H42" />
      <path
        d="M24 9 H40 C40 15 44 17 46 23 C47 29 42 32 42 36 C42 40 48 44 48 48 H16 C16 44 22 40 22 36 C22 32 17 29 18 23 C20 17 24 15 24 9 Z"
        className="fill-[var(--piece-5)]"
      />
      <path d="M22 35 C28 38 36 38 42 35" className="stroke-accent" strokeWidth={2.5} strokeDasharray="3 3" />
      <circle cx="32" cy="6" r="2.5" className="fill-ink" />
    </IllustrationSvg>
  );
}
