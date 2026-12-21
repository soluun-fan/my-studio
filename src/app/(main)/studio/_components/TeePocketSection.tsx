import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StyleOptions } from "@/types/pattern";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";

type TeePocketSectionProps = {
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
};

/** A tee's chest patch pocket on the wearer's left, or none (photo plan E1, D-55). */
export default function TeePocketSection({ style, onChange }: TeePocketSectionProps) {
  const t = useDictionary().studio.customize;
  return (
    <PanelSection title={t.pocket}>
      <PillGroup
        value={style.hasPocket ? "chest" : "none"}
        onChange={(value) => onChange("hasPocket", value === "chest" ? true : undefined)}
        options={(["none", "chest"] as const).map((pocket) => ({ value: pocket, label: t.pockets[pocket] }))}
      />
    </PanelSection>
  );
}
