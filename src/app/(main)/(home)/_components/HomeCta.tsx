import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import SpoolIcon from "./illustrations/SpoolIcon";
import Sticker from "./illustrations/Sticker";
import TapeMeasureIcon from "./illustrations/TapeMeasureIcon";
import TeeIcon from "./illustrations/TeeIcon";

/** Closing call to action on the graphite (dark) palette: `.uran` without `.light` swaps the colour tokens. */
export default function HomeCta({ text }: { text: Dictionary["home"]["cta"] }) {
  return (
    <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8">
      <div className="uran relative isolate overflow-hidden rounded-2xl bg-app px-8 py-14 text-ink sm:px-14 sm:py-16">
        <div
          aria-hidden
          className="cutting-mat absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_60%_90%_at_100%_50%,black,transparent_70%)]"
        />
        <div aria-hidden className="absolute -top-24 -left-24 -z-10 size-72 rounded-full bg-accent/25 blur-3xl" />
        {/* `uran light` keeps the stickers on the bright palette inside this dark band. */}
        <div aria-hidden className="uran light pointer-events-none absolute top-1/2 right-10 hidden h-56 w-80 -translate-y-1/2 lg:block">
          <Sticker className="absolute top-0 left-24 rotate-6">
            <TeeIcon className="size-32" />
          </Sticker>
          <Sticker className="absolute bottom-0 left-0 -rotate-12">
            <SpoolIcon className="size-24" />
          </Sticker>
          <Sticker className="absolute right-0 bottom-2 rotate-12">
            <TapeMeasureIcon className="size-24" />
          </Sticker>
        </div>
        <h2 className="max-w-[32rem] text-[32px] leading-tight font-semibold tracking-[-0.025em] text-balance sm:text-[40px]">{text.title}</h2>
        <p className="mt-3 max-w-[32rem] text-[16px] text-ink-2">{text.text}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/studio"
            className="group flex h-11 items-center gap-2 rounded-md bg-accent px-6 text-[14.5px] font-semibold text-accent-ink transition hover:brightness-110"
          >
            {text.primary}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/dress"
            className="flex h-11 items-center rounded-md border border-line-strong px-6 text-[14.5px] font-medium text-ink transition hover:bg-surface-2"
          >
            {text.secondary}
          </Link>
        </div>
      </div>
    </section>
  );
}
