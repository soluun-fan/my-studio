"use client";

import { Canvas } from "@react-three/fiber";
import { X } from "lucide-react";
import { useEffect, useMemo } from "react";
import { NeutralToneMapping } from "three";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { DrapeRequest } from "@/types/drape";
import type { MannequinMesh } from "@/types/mannequin";
import { sewAlongRig } from "../_features/sewAlongRig";
import { SEW_ALONG_STEPS } from "../_features/sewAlongSteps";
import { useSewAlongGarment } from "../_features/useSewAlongGarment";
import { useSewAlongPlayer } from "../_features/useSewAlongPlayer";
import SewAlongCaption from "./SewAlongCaption";
import SewAlongControls from "./SewAlongControls";
import SewAlongScene from "./SewAlongScene";

type SewAlongViewProps = { request: DrapeRequest; body: MannequinMesh; onClose: () => void };

/**
 * «Оёж үзэх» full screen over the studio (its side columns hidden): the deel sewn one seam group at a time on the mannequin, a
 * large caption per step and the player's controls. Played back from one server drape, so it looks the same every time.
 */
export default function SewAlongView({ request, body, onClose }: SewAlongViewProps) {
  const t = useDictionary().sewAlong;
  const { garment, hasFailed, retry } = useSewAlongGarment(request);
  const rig = useMemo(() => (garment ? sewAlongRig(garment) : null), [garment]);
  const player = useSewAlongPlayer(SEW_ALONG_STEPS);
  const step = SEW_ALONG_STEPS[player.step];
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={t.open} data-sew-along className="fixed inset-0 z-[60] bg-[radial-gradient(ellipse_at_50%_35%,#2c3440_0%,#151a21_55%,#0b0d11_100%)]">
      {rig ? (
        <div className="absolute inset-x-0 top-0 bottom-[min(36vh,310px)]">
        <Canvas shadows="percentage" dpr={[1, 2]} camera={{ position: SEW_ALONG_STEPS[0].camera.position, fov: 32, near: 0.01, far: 30 }} gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping }}>
          <SewAlongScene rig={rig} steps={SEW_ALONG_STEPS} body={body} clock={player.clock} advance={player.advance} />
        </Canvas>
        </div>
      ) : (
        <div className="grid h-full place-items-center text-[22px] text-white/80">
          {hasFailed ? (
            <div className="flex flex-col items-center gap-4"><p>{t.failed}</p><button type="button" onClick={retry} className="rounded-full bg-white px-5 py-2 text-[16px] font-semibold text-black">{t.retry}</button></div>
          ) : <p className="animate-pulse">{t.preparing}</p>}
        </div>
      )}
      <button type="button" onClick={onClose} aria-label={t.close} title={t.close} className="absolute top-5 right-5 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><X className="size-6" /></button>
      <p className="absolute top-6 left-6 rounded-full bg-white/10 px-4 py-2 text-[14px] text-white/75">{t.draft}</p>
      {rig && (
        <div className="absolute inset-x-0 bottom-0 flex h-[min(36vh,310px)] flex-col items-center justify-end gap-5 pb-7">
          <SewAlongCaption action={step.action} step={player.step} total={SEW_ALONG_STEPS.length} isDone={player.isDone} />
          <SewAlongControls step={player.step} total={SEW_ALONG_STEPS.length} isPlaying={player.isPlaying} isDone={player.isDone}
            onToggle={player.toggle} onPrevious={player.previous} onNext={player.next} onRestart={player.restart} onStep={player.goTo} />
        </div>
      )}
    </div>
  );
}
