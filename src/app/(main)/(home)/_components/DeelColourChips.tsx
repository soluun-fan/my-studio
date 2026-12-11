import Link from "next/link";
import { studioDeelHref } from "@/lib/pattern/studioDeelHref";
import type { Dictionary } from "@/types/i18n";
import { DEEL_PHOTO_EXAMPLES } from "../_features/deelPhotoExamples";

type DeelColourChipsProps = { label: string; names: Dictionary["deelPhoto"]["colourways"] };

/** "Or start from a colour": ready deel looks that open the studio's deel without a picture. */
export default function DeelColourChips({ label, names }: DeelColourChipsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-[13px]">
      <span className="text-ink-3">{label}</span>
      {DEEL_PHOTO_EXAMPLES.map(({ id, swatch, look }) => (
        <Link
          key={id}
          href={studioDeelHref(look, false)}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-1 font-medium text-ink-2 transition hover:border-gold hover:text-ink"
        >
          <span aria-hidden className="size-3 rounded-full ring-1 ring-black/10" style={{ background: swatch }} />
          {names[id]}
        </Link>
      ))}
    </div>
  );
}
