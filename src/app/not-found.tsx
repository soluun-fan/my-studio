import Link from "next/link";
import BrandLogo from "@/components/layout/BrandLogo";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";

/** A wrong address: said plainly in the visitor's language, with the way home. */
export default async function NotFound() {
  const t = getDictionary(await getLocale()).account;
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-5 bg-black px-6 text-center text-white">
      <BrandLogo className="size-12" />
      <h1 className="text-[28px] font-semibold tracking-tight">{t.notFoundTitle}</h1>
      <p className="max-w-md text-[15px] text-white/70">{t.notFoundText}</p>
      <Link href="/" className="flex h-11 items-center rounded-full bg-ivory px-6 text-[14px] font-semibold text-ink-black transition hover:bg-white">
        {t.notFoundHome}
      </Link>
    </main>
  );
}
