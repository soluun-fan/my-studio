/**
 * The Uran mark: a "U" drawn as one line with a stitched seam inside it, and a dressmaker's pin head on its right arm.
 * Vector, so it stays sharp from a tab icon to the footer; the U takes the text colour around it (white on dark, ink on
 * light), the pin head stays dusty rose. Size is set by the `className` (e.g. `size-7`).
 */
export default function BrandLogo({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={`shrink-0 ${className}`}>
      <path d="M8.5 6.5V17.5a7.5 7.5 0 0 0 15 0V11" fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="round" />
      <path
        d="M12.4 9V17.5a3.6 3.6 0 0 0 7.2 0V13"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.1}
        strokeDasharray="1.6 1.7"
        strokeLinecap="round"
        opacity={0.55}
      />
      <circle cx={23.5} cy={6.6} r={3.5} fill="#c9707c" />
      <circle cx={22.4} cy={5.5} r={1} fill="#fff" opacity={0.55} />
    </svg>
  );
}
