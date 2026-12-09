import { Plus } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import SectionHeading from "./SectionHeading";

/** FAQ as native <details> rows: accessible and works without client JavaScript. */
export default function HomeFaq({ text }: { text: Dictionary["home"]["faq"] }) {
  return (
    <section id="faq" className="mx-auto grid max-w-[1280px] scroll-mt-20 gap-10 px-4 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
      <SectionHeading title={text.title} lead={text.lead} />
      <div className="divide-y divide-line border-y border-line">
        {text.items.map((item, index) => (
          <details key={item.question} className="group" open={index === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[16px] font-semibold text-ink transition hover:text-accent-strong [&::-webkit-details-marker]:hidden">
              {item.question}
              <Plus className="size-4 shrink-0 text-ink-3 transition group-open:rotate-45 group-open:text-accent-strong" aria-hidden />
            </summary>
            <p className="-mt-1 max-w-[40rem] pb-5 text-[14.5px] leading-relaxed text-ink-2">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
