import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StyleOptions } from "@/types/pattern";
import DeelTrimsSection from "./DeelTrimsSection";
import SashSection from "./SashSection";

type DeelStyleSectionProps = {
  style: StyleOptions;
  onChange: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
};

/** A deel's own choices: its belt, and its trims: edging, knot buttons and the sleeve end plain, contrast or цомбон (DT11 p.99, D-66). */
export default function DeelStyleSection({ style, onChange }: DeelStyleSectionProps) {
  const t = useDictionary().studio.customize;
  return (
    <>
      <SashSection style={style} onChange={onChange} hint={t.sashHint} />
      <DeelTrimsSection />
    </>
  );
}
