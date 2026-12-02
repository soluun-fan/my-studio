import { LoaderCircle } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

export default function ViewerLoading() {
  const label = useDictionary().studio.a11y.loading;
  return (
    <div className="flex h-full w-full items-center justify-center text-ink-2">
      <LoaderCircle className="size-6 animate-spin" aria-label={label} />
    </div>
  );
}
