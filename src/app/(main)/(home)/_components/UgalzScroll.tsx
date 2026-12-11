type UgalzScrollProps = { className?: string };

const HORN = "M0 34C0 14 18 -2 36 6C52 13 50 34 36 36C26 37 24 25 32 23C36 22 38 26 36 28";
const SMALL = "M0 34C4 26 12 24 18 28C22 31 20 36 16 35";

/** Хос угалз: a pair of horn scrolls rising from one stem, mirrored, in currentColor. */
export default function UgalzScroll({ className = "" }: UgalzScrollProps) {
  return (
    <svg viewBox="-56 -4 112 44" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
      <path d={HORN} />
      <path d={HORN} transform="scale(-1 1)" />
      <path d={SMALL} transform="translate(0 4)" opacity={0.75} />
      <path d={SMALL} transform="translate(0 4) scale(-1 1)" opacity={0.75} />
      <circle cx={0} cy={36} r={2.4} fill="currentColor" stroke="none" />
    </svg>
  );
}
