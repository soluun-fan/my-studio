"use client";

import { useEffect, useRef } from "react";
import type { StageSound } from "@/types/sound";
import { buttonsSewn } from "./buttonsSewn";
import type { LiveClothLink } from "./LiveClothLink";
import { sewingSoundEngine as engine } from "./sewingSoundEngine";
import { stitchProgress } from "./stitchProgress";
import { VEST_STAGE_SOUNDS } from "./vestStageSounds";

/** Where the run was at the last frame heard. */
type Heard = { index: number; buttons: number; isDone: boolean };

const isSeam = (sound: StageSound | undefined) => sound === "slow" || sound === "fast";

/**
 * The sound of «Амьдаар оёх» sewing a garment step by step (owner, 2026-12-23), heard only on a run the user started (`isManual`).
 * Each step's sound starts with it; the machine runs only while the needle runs along the seam (`stitchProgress`); a seam step ends
 * with a chime unless skipped; the buttons snap as each is done up; the end sounds and the room tone dies away. `unlock` belongs to
 * the click that starts a run, `skip` to the click on Next step. `canSew`: the garment is sewn step by step (sounds decoded ahead).
 */
export function useSewingSound(link: LiveClothLink | null, isManual: boolean, isOn: boolean, canSew: boolean): { unlock: () => void; skip: () => void } {
  const skipped = useRef(false);
  // A new run was asked for: the old one, still on screen until the new cloth is ready, is not heard any more.
  const isSilenced = useRef(false);

  // Decoded ahead while a garment sewn step by step is open, so the first run is heard from its start.
  useEffect(() => { if (canSew) engine.preload(); }, [canSew]);

  useEffect(() => { engine.setMuted(!isOn); }, [isOn]);

  useEffect(() => {
    engine.hush();
    isSilenced.current = false;
    if (!link || !isManual) return;
    let frame = 0, heard: Heard = { index: -1, buttons: 0, isDone: false };
    const hear = () => {
      frame = requestAnimationFrame(hear);
      const sounds = link.stages?.length === VEST_STAGE_SOUNDS.length ? VEST_STAGE_SOUNDS : null;
      if (!sounds || heard.isDone || isSilenced.current) return;
      engine.begin();
      const stage = link.frame?.stage;
      if (!stage) {
        if (heard.index >= 0) { engine.finish(); heard = { ...heard, isDone: true }; }
        return;
      }
      const sound = sounds[stage.index];
      if (stage.index !== heard.index) {
        engine.stopLoop();
        // Steps 2–6 (seams, facings, hem) end with a chime, unless the user skipped on.
        if (isSeam(sounds[heard.index]) && !skipped.current) engine.play("step-done");
        skipped.current = false;
        if (sound === "rustle") engine.play("pieces-rustle");
        if (isSeam(sound)) engine.play("thread-pull");
        heard = { index: stage.index, buttons: 0, isDone: false };
      }
      const progress = stitchProgress(stage.share, sound), isRunning = progress > 0 && progress < 1;
      if (isSeam(sound) && isRunning && !engine.isLooping) engine.startLoop(sound === "slow" ? "sew-loop-slow" : "sew-loop-fast");
      if (isSeam(sound) && !isRunning && engine.isLooping) engine.stopLoop();
      if (sound === "buttons") {
        const done = Math.floor(buttonsSewn(progress, link.stages?.[stage.index]?.lines.length ?? 0));
        for (; heard.buttons < done; heard.buttons++) engine.play("button-snap");
      }
    };
    frame = requestAnimationFrame(hear);
    return () => { cancelAnimationFrame(frame); engine.hush(); };
  }, [link, isManual]);

  return {
    unlock: () => { engine.unlock(); engine.hush(); isSilenced.current = true; },
    skip: () => { skipped.current = true; engine.cut(); },
  };
}
