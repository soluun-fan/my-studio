import { Play, RotateCcw, SkipForward, Sparkles, Square, Volume2, VolumeX } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

type LiveSewControlsProps = {
  /** The user started the live cloth («Амьдаар оёх»); the preview while the server drapes does not count. */
  isRunning: boolean;
  onSimulate: () => void;
  onStop: () => void;
  /** Free mode: the server drapes this garment finer, once asked. Left out when the server drapes anyway. */
  onFine?: () => void;
  /** While a garment is sewn step by step: straight on to its next step. */
  onNextStep?: () => void;
  /** A garment sewn step by step is heard while sewn: sound on or off, kept between visits. */
  sound?: { isOn: boolean; toggle: () => void };
};

const quiet = "flex h-9 items-center gap-1.5 rounded-md border border-line-strong bg-surface/95 px-3 text-[13px] font-semibold text-ink shadow backdrop-blur transition hover:bg-surface-2";
const icon = "flex size-9 items-center justify-center rounded-md border border-line-strong bg-surface/95 text-ink-2 shadow backdrop-blur transition hover:bg-surface-2 hover:text-ink";

/**
 * «Амьдаар оёх» on the 3D view (D-102): a secondary button (the step's Next stays the one pink button), Space too. Next step, sew
 * again and the sound show only while sewing; «Fine drape» only in free mode. The tape and ease table are under Size ▸ «Нарийвчилсан».
 */
export default function LiveSewControls({ isRunning, onSimulate, onStop, onFine, onNextStep, sound }: LiveSewControlsProps) {
  const { toolbar: t, steps } = useDictionary(), m = steps.more;
  return (
    <div role="toolbar" aria-label={t.tools3d} className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 max-md:top-2 max-md:bottom-auto max-md:left-14 max-md:translate-x-0">
      <button type="button" onClick={isRunning ? onStop : onSimulate} aria-pressed={isRunning} aria-keyshortcuts="Space" title={m.liveSewHint} className={quiet}>
        {isRunning ? <Square className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
        {isRunning ? m.stopSew : m.liveSew}
      </button>
      {onFine && !isRunning && <button type="button" onClick={onFine} title={t.fineDrapeHint} className={quiet}><Sparkles className="size-3.5" aria-hidden />{m.fineDrape}</button>}
      {isRunning && onNextStep && <button type="button" onClick={onNextStep} className={quiet}><SkipForward className="size-3.5" aria-hidden />{t.nextStep}</button>}
      {isRunning && <button type="button" onClick={onSimulate} aria-label={t.sewAgain} title={t.sewAgain} className={icon}><RotateCcw className="size-4" aria-hidden /></button>}
      {isRunning && sound && (
        <button type="button" onClick={sound.toggle} aria-pressed={sound.isOn} aria-label={sound.isOn ? t.soundOn : t.soundOff} title={sound.isOn ? t.soundOn : t.soundOff} className={icon}>
          {sound.isOn ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
        </button>
      )}
    </div>
  );
}
