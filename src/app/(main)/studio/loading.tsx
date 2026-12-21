import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";

export default async function StudioLoading() {
  const text = getDictionary(await getLocale()).studio.a11y.loading;
  return (
    <div role="status" className="flex min-h-[60vh] items-center justify-center gap-3 text-sm text-stone-600">
      <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-stone-200 border-t-stone-600 motion-reduce:animate-none" />
      {text}
    </div>
  );
}
