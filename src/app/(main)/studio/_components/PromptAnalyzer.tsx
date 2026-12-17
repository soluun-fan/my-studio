import { LoaderCircle, Sparkles } from "lucide-react";
import { STYLE_PRESETS } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GarmentSpec, PromptTag } from "@/types/pattern";
import PanelSection from "./PanelSection";
import PromptTags from "./PromptTags";

type PromptAnalyzerProps = {
  prompt: string;
  tags: PromptTag[];
  isAnalyzing: boolean;
  onPromptChange: (value: string) => void;
  onAnalyze: () => void;
  /** Ready-made styles to start from; left out where the Library already offers them. */
  onPreset?: (spec: GarmentSpec, prompt: string) => void;
};

export default function PromptAnalyzer(props: PromptAnalyzerProps) {
  const { prompt, tags, isAnalyzing, onPromptChange, onAnalyze, onPreset } = props;
  const { describe: t, presets } = useDictionary().studio;

  return (
    <>
      <PanelSection title={t.title} hint={t.hint}>
        <div className="rounded-lg border border-line-strong bg-surface-2 focus-within:border-accent">
          <textarea
            value={prompt}
            onChange={(event) => onPromptChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) onAnalyze();
            }}
            rows={4}
            maxLength={400}
            placeholder={t.placeholder}
            aria-label={t.title}
            className="block w-full resize-none bg-transparent px-4 pt-3.5 text-[13px] leading-relaxed text-ink placeholder:text-ink-3 focus:outline-none"
          />
          <div className="flex justify-end px-3 pb-3">
            <button
              type="button"
              onClick={onAnalyze}
              disabled={isAnalyzing || !prompt.trim()}
              className="flex h-8 items-center gap-2 rounded-full bg-accent px-5 text-[12.5px] font-semibold text-accent-ink transition hover:brightness-105 disabled:opacity-40"
            >
              {isAnalyzing ? <LoaderCircle className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              {isAnalyzing ? t.reading : t.apply}
            </button>
          </div>
        </div>
        {tags.length > 0 && <PromptTags tags={tags} />}
      </PanelSection>
      {onPreset && <PanelSection title={t.presets}>
        <div className="space-y-2">
          {STYLE_PRESETS.map((preset) => (
            <button
              key={preset.slug}
              type="button"
              onClick={() => onPreset(preset.spec, presets[preset.slug].prompt)}
              className="block w-full rounded-md border border-line px-4 py-3 text-left transition hover:border-accent hover:bg-surface-2"
            >
              <span className="block text-[13px] font-semibold text-ink">{presets[preset.slug].label}</span>
              <span className="mt-0.5 block text-[12px] text-ink-2">{presets[preset.slug].description}</span>
            </button>
          ))}
        </div>
      </PanelSection>}
    </>
  );
}
