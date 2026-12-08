import { CircleX } from "lucide-react";

type UnsupportedNoticeProps = { title: string; reasons: string[] };

/** CLAUDE rule 6: a design the engine cannot draft is refused with its reasons, never guessed. */
export default function UnsupportedNotice({ title, reasons }: UnsupportedNoticeProps) {
  return (
    <section className="flex gap-3 absolute top-1/2 left-1/2 w-96 -translate-x-1/2 -translate-y-1/2 rounded-md border border-bad/40 bg-surface p-4 shadow-xl">
      <CircleX className="mt-0.5 size-4 shrink-0 text-bad" aria-hidden />
      <div>
        <h3 className="text-[12.5px] font-semibold">{title}</h3>
        <p className="mt-1 text-[12px] text-ink-2">{reasons.join(", ")}</p>
      </div>
    </section>
  );
}
