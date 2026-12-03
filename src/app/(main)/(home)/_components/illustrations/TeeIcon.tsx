import IllustrationSvg from "./IllustrationSvg";

/** Flat T-shirt with stitched hems. */
export default function TeeIcon({ className }: { className?: string }) {
  return (
    <IllustrationSvg className={className}>
      <path
        d="M22 9 L11 15 L5 28 L14 32 L18 26 L18 57 L46 57 L46 26 L50 32 L59 28 L53 15 L42 9 C40 15 36 17 32 17 C28 17 24 15 22 9 Z"
        className="fill-[var(--piece-1)]"
      />
      <path d="M18 51 H46 M8 25 L16 28.5 M56 25 L48 28.5" strokeWidth={1.5} strokeDasharray="3 3" />
      <path d="M25 11 C27 15 30 16 32 16 C34 16 37 15 39 11" className="stroke-accent" strokeWidth={2} />
    </IllustrationSvg>
  );
}
