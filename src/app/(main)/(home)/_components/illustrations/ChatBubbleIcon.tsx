import IllustrationSvg from "./IllustrationSvg";

/** Speech bubble with a sparkle: "describe it in words". */
export default function ChatBubbleIcon({ className }: { className?: string }) {
  return (
    <IllustrationSvg className={className}>
      <path
        d="M10 14 C10 10 13 8 17 8 H47 C51 8 54 10 54 14 V36 C54 40 51 42 47 42 H28 L16 54 V42 C12 42 10 40 10 36 Z"
        className="fill-[var(--piece-2)]"
      />
      <path d="M32 14 L34.5 22 L42 25 L34.5 28 L32 36 L29.5 28 L22 25 L29.5 22 Z" className="fill-accent" strokeWidth={2} />
    </IllustrationSvg>
  );
}
