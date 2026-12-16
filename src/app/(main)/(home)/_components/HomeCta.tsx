import Image from "next/image";
import type { Dictionary } from "@/types/i18n";
import PrimaryCta from "./PrimaryCta";

type HomeCtaProps = { text: Dictionary["home"]["cta"]; cta: string };

/** Closing screen: the tee on the black form, dimmed behind one large line and the way into the studio. */
export default function HomeCta({ text, cta }: HomeCtaProps) {
  return (
    <section id="get-started" data-section="final" className="relative isolate flex min-h-[80svh] items-center overflow-hidden">
      <Image src="/home/tee-form.jpg" alt="" fill sizes="100vw" className="-z-20 object-cover object-[50%_30%] opacity-45" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_70%_at_50%_50%,rgba(0,0,0,0.2),#000_85%)]" />
      <div className="mx-auto flex max-w-3xl flex-col items-center px-5 text-center">
        <h2 className="text-[42px] leading-[1.02] font-semibold tracking-[-0.04em] text-balance text-white sm:text-[72px]">{text.title}</h2>
        <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-white/60">{text.lead}</p>
        <PrimaryCta label={cta} place="final" className="mt-10" />
      </div>
    </section>
  );
}
