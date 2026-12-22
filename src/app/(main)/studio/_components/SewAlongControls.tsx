import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

type SewAlongControlsProps = {
  step: number; total: number; isPlaying: boolean; isDone: boolean;
  onToggle: () => void; onPrevious: () => void; onNext: () => void; onRestart: () => void; onStep: (step: number) => void;
};

const BUTTON = "grid size-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30";

/** Play or pause, previous, next and start again, with a dot per step (the current one long, the done ones filled). */
export default function SewAlongControls({ step, total, isPlaying, isDone, onToggle, onPrevious, onNext, onRestart, onStep }: SewAlongControlsProps) {
  const t = useDictionary().sewAlong;
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2.5">
        {Array.from({ length: total }, (_, k) => (
          <button key={k} type="button" aria-label={`${k + 1}`} aria-current={k === step && !isDone ? "step" : undefined} onClick={() => onStep(k)}
            className={`h-2.5 rounded-full transition-all ${k === step && !isDone ? "w-9 bg-white" : k < step || isDone ? "w-2.5 bg-white/80" : "w-2.5 bg-white/25"}`} />
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className={BUTTON} aria-label={t.restart} title={t.restart} onClick={onRestart}><RotateCcw className="size-5" /></button>
        <button type="button" className={BUTTON} aria-label={t.previous} title={t.previous} onClick={onPrevious} disabled={step === 0 && !isDone}><ChevronLeft className="size-6" /></button>
        <button type="button" className="grid size-16 place-items-center rounded-full bg-white text-black transition hover:bg-white/85" aria-label={isPlaying ? t.pause : t.play} title={isPlaying ? t.pause : t.play} onClick={isDone ? onRestart : onToggle}>
          {isPlaying && !isDone ? <Pause className="size-7" /> : <Play className="size-7 translate-x-0.5" />}
        </button>
        <button type="button" className={BUTTON} aria-label={t.next} title={t.next} onClick={onNext} disabled={step === total - 1}><ChevronRight className="size-6" /></button>
      </div>
    </div>
  );
}
