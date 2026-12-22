"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry, type Mesh, type MeshPhysicalMaterial } from "three";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import type { SewAction, SewPartRig } from "@/types/sewAlong";
import type { SewNow } from "../_features/sewNow";
import { sewPositions } from "../_features/sewPositions";
import ClothMaterial from "./ClothMaterial";

/** How bright a part not being sewn is drawn while another is, and how fast (per second) it fades either way. */
const DIMMED = 0.32, FADE = 3;

type SewAlongPartProps = { rig: SewPartRig; order: SewAction[]; now: RefObject<SewNow>; fabric: FabricPreset; textures: FabricTextures };

/**
 * One deel part, moved each frame to where the sew-along has got (re-shaped only when its own step moves it), bright while it is
 * the step's work and dimmed while another part is.
 */
export default function SewAlongPart({ rig, order, now, fabric, textures }: SewAlongPartProps) {
  const mesh = useRef<Mesh>(null);
  const geometry = useMemo(() => {
    const built = new BufferGeometry();
    built.setAttribute("position", new BufferAttribute(new Float32Array(rig.final), 3));
    built.setAttribute("uv", new BufferAttribute(rig.uv, 2));
    built.setIndex(new BufferAttribute(rig.index, 1));
    built.computeVertexNormals();
    return built;
  }, [rig]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const shaped = useRef("");
  const base = useRef<{ sheen: number; specular: number } | null>(null);
  const actions = useMemo(() => [...Object.keys(rig.zip), ...(rig.float ? [rig.float.action] : [])] as SewAction[], [rig]);

  useFrame((_, delta) => {
    const { state, focus, isMoving } = now.current;
    const at = (action: SewAction) => { const step = order.indexOf(action); return step < state.step ? "d" : step > state.step ? "w" : `n${state.needle.toFixed(4)}`; };
    const key = actions.map(at).join();
    if (key !== shaped.current) {
      const position = geometry.getAttribute("position") as BufferAttribute;
      sewPositions(rig, order, state, position.array as Float32Array);
      position.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      shaped.current = key;
    }
    if (!mesh.current) return;
    // The sash (first added in the last step) is not there before it; a part set aside is out of sight between the first step and its own.
    const own = rig.float ? order.indexOf(rig.float.action) : 0;
    if (rig.float?.action === "finish") mesh.current.visible = state.step >= own;
    else if (rig.float?.isSetAside) mesh.current.visible = state.step === 0 || state.step >= own;
    const material = mesh.current.material as MeshPhysicalMaterial;
    base.current ??= { sheen: material.sheen, specular: material.specularIntensity };
    const target = !isMoving || focus.length === 0 || focus.includes(rig.key) ? 1 : DIMMED;
    const shade = material.color.r + (target - material.color.r) * Math.min(1, delta * FADE);
    material.color.setScalar(shade);
    // Dimmed all through: a dark dye under a bright sheen still reads as lit.
    material.sheen = base.current.sheen * shade;
    material.specularIntensity = base.current.specular * shade;
  });

  return (
    <mesh ref={mesh} geometry={geometry} castShadow receiveShadow>
      <ClothMaterial fabric={fabric} textures={textures} isBand={false} />
    </mesh>
  );
}
