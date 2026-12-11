import { useId } from "react";

type AlkhanBandProps = { className?: string };

/**
 * Алхан хээ: the hammer key ornament of Mongolian borders, drawn as a repeating band between two rules.
 * Uses currentColor, so the parent's text colour tints it.
 */
export default function AlkhanBand({ className = "" }: AlkhanBandProps) {
  const id = useId();
  return (
    <div aria-hidden className={`mx-auto max-w-[1440px] px-4 sm:px-8 ${className}`}>
      <svg className="block h-7 w-full" preserveAspectRatio="none">
        <defs>
          <pattern id={id} width={24} height={28} patternUnits="userSpaceOnUse">
            <path d="M0 1.5H24M0 26.5H24" stroke="currentColor" strokeWidth={1} />
            <path d="M0 22H24M19 22V6H5V16H13V11" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="square" />
          </pattern>
        </defs>
        <rect width="100%" height={28} fill={`url(#${id})`} />
      </svg>
    </div>
  );
}
