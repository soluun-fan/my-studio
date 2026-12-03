type TapeTone = "coral" | "blue" | "green";

const TONE_COLOUR: Record<TapeTone, string> = { coral: "var(--accent)", blue: "var(--grain)", green: "var(--ok)" };

/** A strip of striped, see-through washi tape; place it with absolute-position classes. */
export default function WashiTape({ tone = "coral", className = "" }: { tone?: TapeTone; className?: string }) {
  const colour = TONE_COLOUR[tone];
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute z-10 h-6 w-24 shadow-sm ${className}`}
      style={{
        backgroundImage: `repeating-linear-gradient(-45deg, color-mix(in srgb, ${colour} 55%, transparent) 0 6px, color-mix(in srgb, ${colour} 28%, transparent) 6px 12px)`,
      }}
    />
  );
}
