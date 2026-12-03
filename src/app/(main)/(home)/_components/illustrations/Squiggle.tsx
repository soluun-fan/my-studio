/** Hand-drawn coral underline for a highlighted word. */
export default function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 16" preserveAspectRatio="none" fill="none" aria-hidden className={className}>
      <path d="M3 10 C20 3 40 3 60 9 S100 16 120 9 S165 2 197 8" className="stroke-accent" strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
}
