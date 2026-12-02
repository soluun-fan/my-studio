import { useDictionary } from "@/lib/i18n/useDictionary";
import type { Fit, Neckline, PromptTag } from "@/types/pattern";

/** Chips showing what the analyzer understood, e.g. "Fit: Slim", "Chest: 100 cm". */
export default function PromptTags({ tags }: { tags: PromptTag[] }) {
  const { describe, tags: names, measurements, fitNames, necklineNames, measure } = useDictionary().studio;

  const describeTag = (tag: PromptTag) => {
    if (tag.field === "knit") return names.knit;
    if (tag.field === "fit") return `${names.fit}: ${fitNames[tag.value as Fit]}`;
    if (tag.field === "neckline") return `${names.neckline}: ${necklineNames[tag.value as Neckline]}`;
    const label = tag.field === "sleeve" || tag.field === "length" ? names[tag.field] : measurements[tag.field];
    return `${label}: ${tag.value} ${measure.unit}`;
  };

  return (
    <div>
      <p className="mb-2 text-[12px] text-ink-3">{describe.found}</p>
      <ul className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <li key={tag.field} className="rounded-full bg-accent-soft px-3 py-1 text-[13px] font-semibold text-ink">
            {describeTag(tag)}
          </li>
        ))}
      </ul>
    </div>
  );
}
