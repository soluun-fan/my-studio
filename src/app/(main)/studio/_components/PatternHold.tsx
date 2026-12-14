import { Shirt } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

/** Covers the pattern while a photo's garment is tried on: the pattern is drafted only from the garment checked on the model. */
export default function PatternHold() {
  const t = useDictionary().tryOn.held;
  return (
    <div role="status" className="absolute inset-0 z-30 flex items-center justify-center bg-app/95 p-6 backdrop-blur">
      <div className="max-w-sm text-center">
        <Shirt className="mx-auto size-8 animate-pulse text-accent-strong" aria-hidden />
        <p className="mt-3 text-[14px] font-semibold text-ink">{t.title}</p>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-2">{t.body}</p>
      </div>
    </div>
  );
}
