import Link from "next/link";
import type { Dictionary } from "@/types/i18n";
import type { DeelShapes } from "../_features/deelShapes";
import DisplayTitle from "./DisplayTitle";

type ClosingFoldProps = { text: Dictionary["home"]["closing"]; shapes: DeelShapes; foldLabel: string };

/** Ending: the cloth folded back to one quarter, ready to cut, beside the invitation. */
export default function ClosingFold({ text, shapes, foldLabel }: ClosingFoldProps) {
  const { width: W, height: H } = shapes;
  return (
    <section aria-labelledby="closing-title" className="night">
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-4 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-7">
          <DisplayTitle id="closing-title" title={text.title} accent={text.titleAccent} stacked className="text-[clamp(52px,8vw,136px)] leading-[0.88]" />
          <p className="mt-8 max-w-[36ch] text-[17px] leading-relaxed text-ink-2">{text.lead}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link href="/studio?garment=deel" className="group inline-flex h-12 items-center gap-3 rounded-full bg-accent px-7 text-[15px] font-medium text-white transition hover:bg-bone hover:text-night">
              {text.primary} <span aria-hidden className="transition group-hover:translate-x-0.5">→</span>
            </Link>
            <Link href="/studio" className="border-b border-ink pb-0.5 text-[15px] font-medium text-ink transition hover:border-accent hover:text-accent">
              {text.secondary}
            </Link>
          </div>
        </div>
        <svg viewBox={`-140 -90 ${W + 200} ${H + 160}`} aria-hidden className="mx-auto block h-auto w-full max-w-[340px] lg:col-span-4 lg:col-start-9">
          <path d={shapes.front} fill="var(--cloth)" />
          <path d={shapes.enger} fill="none" stroke="var(--gold)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
          <line x1={0} y1={-70} x2={0} y2={H + 50} stroke="var(--gold)" strokeDasharray="10 7" vectorEffect="non-scaling-stroke" />
          <line x1={-120} y1={0} x2={W + 40} y2={0} stroke="var(--gold)" strokeDasharray="10 7" vectorEffect="non-scaling-stroke" />
          <text x={-24} y={H / 2} transform={`rotate(-90 -24 ${H / 2})`} textAnchor="middle" className="font-tech" fontSize={34} fill="var(--gold)">
            {foldLabel}
          </text>
        </svg>
      </div>
    </section>
  );
}
