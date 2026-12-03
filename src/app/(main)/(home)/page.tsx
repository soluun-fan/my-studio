import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import PatternLibrary from "./_components/PatternLibrary";

export async function generateMetadata(): Promise<Metadata> {
  const t = getDictionary(await getLocale()).workbench;
  return { title: `Uran · ${t.library}`, description: t.subtitle };
}

export default async function HomePage() {
  const locale = await getLocale();
  return <PatternLibrary text={getDictionary(locale).workbench} locale={locale} />;
}
