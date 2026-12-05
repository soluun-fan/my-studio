type StickerProps = { className?: string; children: React.ReactNode };

/** Die-cut sticker look: a white rim traced around any illustration plus a soft drop shadow. */
export default function Sticker({ className = "", children }: StickerProps) {
  return (
    <span
      className={`inline-block [filter:drop-shadow(2.5px_0_0_white)_drop-shadow(-2.5px_0_0_white)_drop-shadow(0_2.5px_0_white)_drop-shadow(0_-2.5px_0_white)_drop-shadow(0_10px_12px_color-mix(in_srgb,var(--shadow-ink)_18%,transparent))] ${className}`}
    >
      {children}
    </span>
  );
}
