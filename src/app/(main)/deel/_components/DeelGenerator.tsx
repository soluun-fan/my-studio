"use client";

import { deelDesignOf } from "@/lib/deel/deelDesignOf";
import type { Dictionary } from "@/types/i18n";
import { deelColoursOf } from "../_features/deelColoursOf";
import { photoFabricColours } from "../_features/photoFabricColours";
import { suggestedFit } from "../_features/suggestedFit";
import { useDeelGenerator } from "../_features/useDeelGenerator";
import { useDeelPhoto } from "../_features/useDeelPhoto";
import { useHomePhoto } from "../_features/useHomePhoto";
import MeasureForm from "./MeasureForm";
import ResultPanel from "./ResultPanel";
import UploadPanel from "./UploadPanel";

type DeelGeneratorProps = { text: Pick<Dictionary, "deelGenerator" | "deelFeature" | "deelSheet" | "deel">; photoFromHome: boolean };

/**
 * One screen: photo and measurements on the left, the result (3D / pattern) on the right; stacked on narrow screens.
 * The AI only reads the photo's design; every line comes from the engine.
 */
export default function DeelGenerator({ text, photoFromHome }: DeelGeneratorProps) {
  const t = text.deelGenerator;
  const photo = useDeelPhoto();
  const generator = useDeelGenerator(text.deelSheet);

  const read = async (chosen: Blob | null) => {
    if (!chosen) return;
    const url = URL.createObjectURL(chosen);
    const [reading, colours] = await Promise.all([photo.analyse(chosen), photoFabricColours(url)]);
    URL.revokeObjectURL(url);
    generator.suggestFit(suggestedFit(reading));
    generator.setLook({ design: deelDesignOf(reading), colours: deelColoursOf(colours, reading) });
  };

  const takePhoto = async (file: File) => read(await photo.choose(file));
  useHomePhoto(photoFromHome, takePhoto);

  const retry = async () => {
    const reading = await photo.analyse();
    generator.suggestFit(suggestedFit(reading));
    generator.setLook((look) => ({ ...look, design: deelDesignOf(reading) }));
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(340px,440px)_minmax(0,1fr)]">
      <div className="grid gap-8">
        <UploadPanel
          text={t}
          features={text.deelFeature}
          preview={photo.preview}
          status={photo.status}
          reading={photo.reading}
          error={photo.error}
          onFile={takePhoto}
          onAnalyse={retry}
        />
        <MeasureForm
          text={t.measure}
          isFirst={photoFromHome && !generator.result}
          values={generator.values}
          errors={generator.errors}
          fit={generator.fit}
          suggested={suggestedFit(photo.reading)}
          canGenerate={generator.canGenerate}
          generating={generator.generating}
          onChange={generator.setValue}
          onFit={generator.pickFit}
          onExample={generator.fillExample}
          onSubmit={generator.generate}
        />
      </div>
      <div className="lg:sticky lg:top-20">
        <ResultPanel text={text} result={generator.result} look={generator.look} />
      </div>
    </div>
  );
}
