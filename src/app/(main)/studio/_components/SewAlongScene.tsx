"use client";

import { ContactShadows } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type RefObject, useMemo, useRef } from "react";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { MannequinMesh } from "@/types/mannequin";
import type { SewAlongStep, SewRig } from "@/types/sewAlong";
import { SEW_START, type SewNow } from "../_features/sewNow";
import { sewTimeline } from "../_features/sewTimeline";
import { useFabricTextures } from "../_features/useFabricTextures";
import SewAlongButtons from "./SewAlongButtons";
import SewAlongCamera from "./SewAlongCamera";
import SewAlongLabels from "./SewAlongLabels";
import SewAlongMannequin from "./SewAlongMannequin";
import SewAlongNeedle from "./SewAlongNeedle";
import SewAlongPart from "./SewAlongPart";
import SewAlongThread from "./SewAlongThread";
import StudioLights from "./StudioLights";

/** Deep blue silk for the deel, a saffron satin sash, light gold thread and gold piping. */
const LOOK = { deel: "#1a3a80", sash: "#e39a2d", thread: "#efdca6", piping: "#d6ac52" };
/** Look only (the drape is already made): heavier silk with a soft, wide sheen instead of a wet gloss, and a quieter satin. */
const SILK = { ...FABRIC_PRESETS.silk, roughness: 0.62, sheen: 0.85, sheenRoughness: 0.5, specular: 0.26, anisotropy: 0.18 };
const SATIN = { ...FABRIC_PRESETS.satin, roughness: 0.5, specular: 0.5, anisotropy: 0.3 };
const PLAIN = { print: "plain", printHex: "#000000" } as const;

type Clock = { elapsed: number; step: number; isDone: boolean };
type SewAlongSceneProps = { rig: SewRig; steps: SewAlongStep[]; body: MannequinMesh; clock: RefObject<Clock>; advance: (seconds: number) => void };

/** The sew-along's 3D scene: the matte mannequin, the deel's parts being sewn, the needle and thread, the piping and buttons. */
export default function SewAlongScene({ rig, steps, body, clock, advance }: SewAlongSceneProps) {
  const order = useMemo(() => steps.map((step) => step.action), [steps]);
  const silk = useFabricTextures("silk", { hex: LOOK.deel, ...PLAIN }, "silk");
  const satin = useFabricTextures("satin", { hex: LOOK.sash, ...PLAIN }, "satin");
  const now = useRef<SewNow>({ ...SEW_START });

  // First each frame: the player moves on, and the moment every part reads is worked out once.
  useFrame((_, delta) => {
    advance(Math.min(delta, 0.1));
    const { step, elapsed, isDone } = clock.current;
    const timing = sewTimeline(steps[step], elapsed);
    const previous = now.current;
    now.current = {
      state: isDone ? { step: steps.length, needle: 0 } : { step, needle: timing.needle },
      camera: timing.camera,
      focus: steps[step].focus,
      isMoving: !isDone && timing.camera > 0.5,
      isDone,
      doneFor: isDone ? previous.doneFor + Math.min(delta, 0.1) : 0,
    };
  }, -1);

  return (
    <>
      <StudioLights />
      <SewAlongCamera steps={steps} now={now} />
      <SewAlongMannequin mesh={body} />
      {silk && satin && rig.parts.map((part) => (
        <SewAlongPart key={part.key} rig={part} order={order} now={now} fabric={part.key.startsWith("sash") ? SATIN : SILK} textures={part.key.startsWith("sash") ? satin : silk} />
      ))}
      {order.map((action) => (rig.paths[action] ?? []).map((path, k) => (
        <group key={`${action}${k}`}>
          {action === "piping"
            ? <SewAlongThread rig={rig} order={order} now={now} path={path} action={action} radius={0.0034} color={LOOK.piping} metalness={0.75} roughness={0.32} />
            : <SewAlongThread rig={rig} order={order} now={now} path={path} action={action} radius={0.0012} color={LOOK.thread} />}
          <SewAlongNeedle rig={rig} order={order} now={now} path={path} step={order.indexOf(action)} />
        </group>
      )))}
      <SewAlongButtons buttons={rig.buttons} order={order} now={now} />
      <SewAlongLabels rig={rig} order={order} now={now} />
      <ContactShadows position={[0, 0.001, 0]} opacity={0.5} scale={2.6} blur={2.6} far={1.8} />
    </>
  );
}
