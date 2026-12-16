import type { Dictionary } from "@/types/i18n";

type HomeFaqProps = { text: Dictionary["home"]["faq"] };

/** Short questions and answers under the closing call to action, as native <details> (no script needed). An answer still "TODO" is not shown. */
export default function HomeFaq({ text }: HomeFaqProps) {
  return (
    <section id="faq" data-section="faq" aria-labelledby="faq-title" className="scroll-mt-16 bg-black px-5 pb-20 sm:px-8">
      <div className="mx-auto max-w-2xl border-t border-white/10 pt-12">
        <h2 id="faq-title" className="text-[24px] font-semibold tracking-[-0.02em] text-white">{text.title}</h2>
        <div className="mt-6 divide-y divide-white/10">
          {text.items.filter((item) => !item.answer.startsWith("TODO")).map((item) => (
            <details key={item.question} className="group py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-[15.5px] font-medium text-white [&::-webkit-details-marker]:hidden">
                {item.question}
                <span aria-hidden className="text-[20px] text-white/60 transition group-open:rotate-45">+</span>
              </summary>
              <p className="pb-4 text-[14.5px] leading-relaxed text-white/75">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
