import type { Metadata } from "next";
import { DRESS_DEMO_PROFILE_CM } from "@/lib/dress/measurements/dressDemoProfile";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import { templates } from "@/lib/garment/templates";
import PatternEditor from "./_components/PatternEditor";
import { requireDressSignIn } from "./_middleware/requireDressSignIn";
import { parseDesignParams } from "./_features/parseDesignParams";
import { parseViewParam } from "./_features/parseViewParam";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = getDictionary(await getLocale()).dress;
  return { title: meta.title, description: meta.description };
}

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export default async function DressPage({ searchParams }: Props) {
  await requireDressSignIn();
  const locale = await getLocale();
  const text = getDictionary(locale);
  const params = await searchParams;
  const template = templates.find((t) => t.id === params.template);
  const design = template?.design ?? parseDesignParams(params);
  const name = template ? text.workbench.templates[template.id as keyof typeof text.workbench.templates] : text.workbench.untitled;
  return <PatternEditor initial={{ version: 1, name, design, measurements: DRESS_DEMO_PROFILE_CM, view: template?.category === "block" ? "block" : parseViewParam(params.view) }} text={text} locale={locale} resume={params.resume === "1"} savedName={typeof params.saved === "string" ? params.saved : undefined} />;
}
