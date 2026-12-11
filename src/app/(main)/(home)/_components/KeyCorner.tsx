type KeyCornerProps = { className?: string };

/** A corner of алхан хээ: two rules meeting at a right angle, with a key hook in the angle. In currentColor. */
export default function KeyCorner({ className = "" }: KeyCornerProps) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden className={className} fill="none" stroke="currentColor" strokeLinecap="square">
      <path d="M78 2H2V78" strokeWidth={1.2} />
      <path d="M62 9H9V62" strokeWidth={2} />
      <path d="M17 42V17H42V33H26V26H34" strokeWidth={2} />
      <path d="M62 9V15M9 62H15" strokeWidth={2} />
    </svg>
  );
}
