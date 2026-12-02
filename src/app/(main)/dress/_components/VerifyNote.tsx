import { TriangleAlert } from "lucide-react";
import type { Dictionary } from "@/types/i18n";

type VerifyNoteProps = { text: Dictionary["dress"]["verify"] };

export default function VerifyNote({ text }: VerifyNoteProps) {
  return (
    <section className="flex gap-3 rounded border border-warn/40 bg-warn/10 p-2.5">
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
      <div>
        <h3 className="text-[12.5px] font-semibold">{text.title}</h3>
        <p className="mt-1 text-[12px] text-ink-2">{text.text}</p>
      </div>
    </section>
  );
}
