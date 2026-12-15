import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/types/i18n";

type HomeCtaProps = { text: Dictionary["home"]["cta"] };

/** Closing screen: the tee on the black form, dimmed behind one large line and the way into the studio. */
export default function HomeCta({ text }: HomeCtaProps) {
  return (
    <section className="relative isolate flex min-h-[80svh] items-center overflow-hidden">
      <Image src="/home/tee-form.jpg" alt="" fill sizes="100vw" className="-z-20 object-cover object-[50%_30%] opacity-45" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_70%_at_50%_50%,rgba(0,0,0,0.2),#000_85%)]" />
      <div className="mx-auto flex max-w-3xl flex-col items-center px-5 text-center">
        <h2 className="text-[42px] leading-[1.02] font-semibold tracking-[-0.04em] text-balance text-white sm:text-[72px]">{text.title}</h2>
        <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-white/60">{text.lead}</p>
        <Link
          href="/studio"
          className="group mt-10 flex h-12 items-center gap-2 rounded-full bg-ivory px-8 text-[15px] font-semibold text-ink-black transition hover:bg-white"
        >
          {text.primary}
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
