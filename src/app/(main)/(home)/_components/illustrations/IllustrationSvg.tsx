type IllustrationSvgProps = { className?: string; children: React.ReactNode };

/** 64×64 frame for the hand-drawn landing illustrations: thick round ink outlines; each shape sets its own fill. */
export default function IllustrationSvg({ className = "", children }: IllustrationSvgProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden className={className}>
      <g className="stroke-ink" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}
