import type { Dictionary } from "@/types/i18n";
import ShowcasePanel from "./ShowcasePanel";

type ShowcaseSectionProps = { text: Dictionary["home"]["landing"]["showcase"] };

/** The 3D experience in one screen: the title, then its two steps side by side on wide screens (one above the other on phones). */
export default function ShowcaseSection({ text }: ShowcaseSectionProps) {
  return (
    <section id="showcase" data-section="showcase" className="relative scroll-mt-16 bg-black">
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:py-16">
        <p className="text-[12px] font-medium tracking-[0.28em] text-white/60 uppercase">{text.eyebrow}</p>
        <h2 className="mt-4 max-w-4xl text-[36px] leading-[1.02] font-semibold tracking-[-0.04em] text-white sm:text-[56px]">{text.title}</h2>
        <div className="mt-10 grid gap-14 lg:mt-12 lg:grid-cols-2 lg:gap-10">
          {text.items.map((item) => (
            <ShowcasePanel key={item.href} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
