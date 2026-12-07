import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import CtaModelPhotos from "./CtaModelPhotos";

type HomeCtaProps = { text: Dictionary["home"]["cta"]; presetText: Dictionary["studio"]["presets"] };

/** Closing call to action on the graphite (dark) palette: `.uran` without `.light` swaps the colour tokens. */
export default function HomeCta({ text, presetText }: HomeCtaProps) {
  const openStudio = (
    <Link
      href="/studio"
      className="group flex h-12 items-center gap-2 rounded-full bg-accent px-8 text-[15.5px] font-semibold text-accent-ink shadow-[0_12px_28px_-12px_var(--accent)] transition hover:brightness-110"
    >
      {text.primary}
      <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
    </Link>
  );

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8">
      <div className="uran relative isolate overflow-hidden rounded-2xl bg-app px-8 py-12 text-ink sm:px-14 sm:py-14">
        <div
          aria-hidden
          className="cutting-mat absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_60%_90%_at_100%_50%,black,transparent_70%)]"
        />
        <div aria-hidden className="absolute -top-24 -left-24 -z-10 size-72 rounded-full bg-accent/25 blur-3xl" />
        <div className="grid items-center gap-10 lg:grid-cols-[auto_1fr_auto]">
          <div className="flex justify-center lg:justify-start">{openStudio}</div>
          <CtaModelPhotos presetText={presetText} />
          <div className="flex justify-center lg:justify-end">{openStudio}</div>
        </div>
      </div>
    </section>
  );
}
