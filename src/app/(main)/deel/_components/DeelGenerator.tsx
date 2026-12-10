"use client";

import type { Dictionary } from "@/types/i18n";
import { suggestedFit } from "../_features/suggestedFit";
import { useDeelGenerator } from "../_features/useDeelGenerator";
import { useDeelPhoto } from "../_features/useDeelPhoto";
import DeelStepper from "./DeelStepper";
import ExportStep from "./ExportStep";
import MeasureStep from "./MeasureStep";
import PatternStep from "./PatternStep";
import PhotoStep from "./PhotoStep";

type DeelGeneratorProps = { text: Pick<Dictionary, "deelGenerator" | "deelFeature" | "deelSheet" | "deel"> };

/** Photo → measurements → pattern → print. Claude only reads the photo's design; the pattern comes from the engine. */
export default function DeelGenerator({ text }: DeelGeneratorProps) {
  const t = text.deelGenerator;
  const photo = useDeelPhoto();
  const generator = useDeelGenerator(text.deelSheet);
  const { step, setStep, result } = generator;
  const reachable = result ? 3 : 1;

  const analyse = async () => generator.suggestFit(suggestedFit(await photo.analyse()));
  const go = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="grid gap-10">
      <DeelStepper labels={t.steps} current={step} reachable={reachable} onPick={go} />
      {step === 0 && (
        <PhotoStep
          text={t}
          features={text.deelFeature}
          preview={photo.preview}
          status={photo.status}
          reading={photo.reading}
          error={photo.error}
          onFile={photo.choose}
          onAnalyse={analyse}
          onNext={() => go(1)}
        />
      )}
      {step === 1 && (
        <MeasureStep
          text={t}
          values={generator.values}
          errors={generator.errors}
          fit={generator.fit}
          suggested={suggestedFit(photo.reading)}
          onChange={generator.setValue}
          onFit={generator.pickFit}
          onExample={generator.fillExample}
          onBack={() => go(0)}
          onSubmit={() => {
            if (generator.generate()) window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
      {step === 2 && result && (
        <PatternStep text={t.pattern} checkText={text.deel.checks} sheet={result.sheet} draft={result.draft} onEdit={() => go(1)} onNext={() => go(3)} />
      )}
      {step === 3 && result && <ExportStep text={t.export} sheetText={text.deelSheet} sheet={result.sheet} onRestart={() => { generator.restart(); window.scrollTo({ top: 0 }); }} />}
    </div>
  );
}
