import type { Metadata } from "next";
import { DRESS_DEMO_PROFILE_CM } from "@/lib/constants";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import BlockWorkspace from "./_components/BlockWorkspace";
import DesignControls from "./_components/DesignControls";
import FlatWindowContent from "./_components/FlatWindowContent";
import PatternWorkspace from "./_components/PatternWorkspace";
import { dressHref } from "./_features/dressHref";
import { parseDesignParams } from "./_features/parseDesignParams";
import { parseViewParam } from "./_features/parseViewParam";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = getDictionary(await getLocale()).dress;
  return { title: meta.title, description: meta.description };
}

type DressPageProps = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export default async function DressPage({ searchParams }: DressPageProps) {
  const locale = await getLocale();
  const t = getDictionary(locale).dress;
  const params = await searchParams;
  const design = parseDesignParams(params);
  const view = parseViewParam(params.view);
  const modes = t.workspace.modes;

  const shell = {
    design,
    measurementsCm: DRESS_DEMO_PROFILE_CM,
    text: t,
    locale,
    modes: [
      { id: "pattern", label: modes.pattern, href: dressHref(design, "pattern", "true") },
      { id: "block", label: modes.block, href: dressHref(design, "block", "true") },
      { id: "3d", label: modes.fit3d, note: fillTemplate(modes.soon, { milestone: "M2b" }) },
      { id: "layout", label: modes.layout, note: fillTemplate(modes.soon, { milestone: "M6" }) },
    ],
    designPanel: <DesignControls design={design} view={view} text={t.design} />,
    flat: <FlatWindowContent design={design} label={t.workspace.sketchLabel} note={t.workspace.flatNote} />,
  };

  return view === "block" ? <BlockWorkspace {...shell} /> : <PatternWorkspace {...shell} />;
}
