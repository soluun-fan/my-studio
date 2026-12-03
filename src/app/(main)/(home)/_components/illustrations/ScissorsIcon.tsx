import IllustrationSvg from "./IllustrationSvg";

/** Open dressmaking shears: two outlined blades crossing at the pivot, coral handles. */
export default function ScissorsIcon({ className }: { className?: string }) {
  return (
    <IllustrationSvg className={className}>
      <path d="M15 41 L60 22" strokeWidth={9} />
      <path d="M15 41 L60 22" strokeWidth={4.5} className="stroke-surface" />
      <path d="M21 53 L52 6" strokeWidth={9} />
      <path d="M21 53 L52 6" strokeWidth={4.5} className="stroke-surface" />
      <circle cx="14.5" cy="41" r="7.5" className="fill-accent" />
      <circle cx="20.5" cy="53" r="7.5" className="fill-accent" />
      <circle cx="14.5" cy="41" r="3" className="fill-surface" strokeWidth={2} />
      <circle cx="20.5" cy="53" r="3" className="fill-surface" strokeWidth={2} />
      <circle cx="34" cy="33" r="2" className="fill-ink" />
    </IllustrationSvg>
  );
}
