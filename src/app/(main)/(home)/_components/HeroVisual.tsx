import { Box, Check } from "lucide-react";
import WindowFrame from "@/components/workspace/WindowFrame";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";
import HeroMeasureCard from "./HeroMeasureCard";
import PincushionIcon from "./illustrations/PincushionIcon";
import ScissorsIcon from "./illustrations/ScissorsIcon";
import SpoolIcon from "./illustrations/SpoolIcon";
import Sticker from "./illustrations/Sticker";
import WashiTape from "./illustrations/WashiTape";
import PatternThumbnail from "./PatternThumbnail";

type HeroVisualProps = {
  spec: GarmentSpec;
  capEaseCm: number;
  text: Dictionary["home"]["hero"];
  measurementLabels: Dictionary["studio"]["measurements"];
  patternText: Dictionary["pattern"];
};

/** The hero's right side: the real sample draft in a workspace window, with floating measurement and 3D chips. */
export default function HeroVisual({ spec, capEaseCm, text, measurementLabels, patternText }: HeroVisualProps) {
  return (
    <div className="relative lg:pl-6">
      <div aria-hidden className="absolute -inset-6 -z-10 rounded-[28px] bg-accent/10 blur-3xl" />
      <WashiTape tone="blue" className="-top-2 left-0 -rotate-[28deg] lg:left-2" />
      <WashiTape tone="green" className="-right-6 -bottom-1 -rotate-[24deg]" />
      <div className="overflow-hidden rounded-xl border border-line-strong shadow-[0_40px_80px_-32px_rgba(16,24,40,0.35)]">
        <WindowFrame
          title={text.windowTitle}
          footer={
            <span className="flex items-center gap-1.5 text-ok">
              <Check className="size-3.5" />
              {fillTemplate(text.capNote, { ease: capEaseCm.toFixed(1) })}
            </span>
          }
        >
          <div className="cutting-mat aspect-[4/3] p-6 sm:p-8">
            <PatternThumbnail spec={spec} label={text.windowTitle} labels={patternText} />
          </div>
        </WindowFrame>
      </div>

      <div className="absolute bottom-10 -right-3 hidden sm:block lg:-right-6">
        <HeroMeasureCard measurements={spec.measurements} labels={measurementLabels} title={text.measureTitle} unit={text.unit} />
      </div>
      <div className="pointer-events-none hidden sm:block" aria-hidden>
        <Sticker className="absolute -bottom-16 -left-10 -rotate-12 lg:-left-12">
          <SpoolIcon className="size-24" />
        </Sticker>
        <Sticker className="absolute -top-14 right-44 rotate-[18deg]">
          <ScissorsIcon className="size-20" />
        </Sticker>
        <Sticker className="absolute top-1/3 -right-10 rotate-6 lg:-right-14">
          <PincushionIcon className="size-20" />
        </Sticker>
      </div>
      <span className="absolute -top-3.5 right-6 flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] font-semibold text-ink shadow-sm">
        <Box className="size-3.5 text-accent" aria-hidden />
        {text.badge3d}
      </span>
    </div>
  );
}
