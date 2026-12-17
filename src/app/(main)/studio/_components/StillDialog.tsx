"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StillLight, StillSettings, StillSize } from "@/types/renderStill";
import { STILL } from "../_features/stillSettings";

type StillDialogProps = { isRendering: boolean; hasFailed: boolean; onRender: (settings: StillSettings) => void; onClose: () => void };

const SIZES: StillSize[] = ["2k", "4k"];
const LIGHTS: StillLight[] = ["studio", "soft", "dramatic"];
const pill = (isOn: boolean) => `rounded-md border px-2.5 py-1 font-medium ${isOn ? "border-accent bg-accent text-accent-ink" : "border-line hover:bg-surface-2"}`;

/** Render ▸ High-quality render… (I1): size, a clear background or not, and the light preset; Render makes the PNG and downloads it. */
export default function StillDialog({ isRendering, hasFailed, onRender, onClose }: StillDialogProps) {
  const t = useDictionary().still;
  const [settings, setSettings] = useState<StillSettings>(STILL.defaults);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const change = (next: Partial<StillSettings>) => setSettings((current) => ({ ...current, ...next }));
  return (
    <dialog ref={dialog} onClose={onClose} aria-label={t.title}
      className="m-auto w-[min(380px,94vw)] rounded-lg border border-line bg-surface p-5 text-[13px] text-ink backdrop:bg-black/50">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">{t.title}</h2>
        <button type="button" onClick={() => dialog.current?.close()} aria-label={t.close} className="rounded p-1 text-ink-3 hover:bg-surface-2 hover:text-ink">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <p className="mb-4 text-[12px] text-ink-3">{t.hint}</p>
      <fieldset disabled={isRendering} className="space-y-3">
        <div role="group" aria-label={t.size} className="flex items-center gap-1.5">
          <span className="w-24 text-ink-2">{t.size}</span>
          {SIZES.map((size) => <button key={size} type="button" aria-pressed={settings.size === size} onClick={() => change({ size })} className={pill(settings.size === size)}>{t.sizes[size]}</button>)}
        </div>
        <div role="group" aria-label={t.light} className="flex items-center gap-1.5">
          <span className="w-24 text-ink-2">{t.light}</span>
          {LIGHTS.map((light) => <button key={light} type="button" aria-pressed={settings.light === light} onClick={() => change({ light })} className={pill(settings.light === light)}>{t.lights[light]}</button>)}
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={settings.isTransparent} onChange={(event) => change({ isTransparent: event.target.checked })} className="accent-accent" />
          {t.transparent}
        </label>
      </fieldset>
      {hasFailed && <p role="alert" className="mt-3 text-[12px] text-bad">{t.failed}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={() => dialog.current?.close()} className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-2">{t.cancel}</button>
        <button type="button" disabled={isRendering} onClick={() => onRender(settings)} aria-busy={isRendering}
          className="rounded-md bg-accent px-3 py-1.5 font-semibold text-accent-ink hover:opacity-90 disabled:opacity-60">{isRendering ? t.rendering : t.render}</button>
      </div>
    </dialog>
  );
}
