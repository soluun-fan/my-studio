import Link from "next/link";
import { Shirt } from "lucide-react";
import GarmentFlat from "@/components/garment/GarmentFlat";
import type { templates } from "@/lib/garment/templates";
import type { Dictionary } from "@/types/i18n";

type Props = { template: (typeof templates)[number]; text: Dictionary["workbench"]; index: number };

export default function TemplateCard({ template, text, index }: Props) {
  const name = text.templates[template.id as keyof typeof text.templates];
  return <Link href={template.category === "knit" ? "/studio" : `/dress?template=${template.id}`} className="group overflow-hidden rounded-xl border border-line bg-surface transition hover:-translate-y-1 hover:border-line-strong hover:shadow-lg focus-visible:outline-2 focus-visible:outline-accent">
    <div className="dot-grid relative flex h-60 items-center justify-center p-7" style={{ "--garment-fill": `var(--piece-${index % 5 + 1})` } as React.CSSProperties}>
      <span className="absolute top-3 left-3 rounded border border-line bg-surface/90 px-2 py-1 text-xs font-medium text-ink-2">{text[template.category]}</span>
      {template.category === "knit" ? <Shirt className="size-36 text-ink-2" strokeWidth={0.6} /> : <GarmentFlat design={template.design} label={name} bodiceOnly={template.category === "block"} />}
      <span className="absolute right-3 bottom-3 rounded-full border border-line bg-surface px-2 py-1 text-xs text-ink-3">{text.draft}</span>
    </div>
    <div className="p-4">
      <h3 className="text-base font-semibold tracking-tight group-hover:text-accent">{name}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{text.descriptions[template.category]}</p>
      <p className="mt-4 text-sm font-medium text-accent">{text.start}</p>
    </div>
  </Link>;
}
