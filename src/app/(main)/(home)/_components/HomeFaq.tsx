import type { Dictionary } from "@/types/i18n";

type HomeFaqProps = { text: Dictionary["home"]["faq"] };

/** Short questions and answers beside the contact form, as native <details> (no script needed). An answer still "TODO" is not shown. */
export default function HomeFaq({ text }: HomeFaqProps) {
  return (
    <section id="faq" data-section="faq" aria-labelledby="faq-title" className="scroll-mt-16">
      <div>
        <h2 id="faq-title" className="font-serif text-[44px] leading-[0.98] font-medium tracking-[-0.02em] sm:text-[68px]">{text.title}</h2>
        <div className="mt-6 divide-y divide-onyx/20">
          {text.items.filter((item) => !item.answer.startsWith("TODO")).map((item) => (
            <details key={item.question} className="group py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-[15.5px] font-medium [&::-webkit-details-marker]:hidden">
                {item.question}
                <span aria-hidden className="text-[20px] text-onyx/75 transition group-open:rotate-45">+</span>
              </summary>
              <p className="pb-4 text-[14.5px] leading-relaxed text-onyx/85">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
