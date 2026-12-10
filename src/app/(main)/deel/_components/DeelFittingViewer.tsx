"use client";

import { Canvas } from "@react-three/fiber";
import { useMemo, useState } from "react";
import { VIEWER } from "@/lib/constants";
import { deelWornMesh } from "@/lib/deel/fitting/deelWornMesh";
import type { DeelDraft } from "@/types/deel";
import type { DeelColours, DeelDesign } from "@/types/deelPattern";
import type { Dictionary } from "@/types/i18n";
import type { MannequinRequest } from "@/types/mannequin";
import { mannequinMeshes } from "../_features/mannequinMeshes";
import { useDeelMannequin } from "../_features/useDeelMannequin";
import type { FittingView } from "./CameraRig";
import DeelFittingScene from "./DeelFittingScene";

type DeelFittingViewerProps = {
  text: Dictionary["deelGenerator"]["fitting"];
  draft: DeelDraft;
  design: DeelDesign;
  colours: DeelColours;
  request: MannequinRequest;
  sleeveCm: number;
  neckCm: number;
};

const VIEWS: FittingView[] = ["front", "side", "back"];

/** The deel worn on a mannequin of the wearer's measurements: the 3D viewer with front, side and back views. */
export default function DeelFittingViewer({ text, draft, design, colours, request, sleeveCm, neckCm }: DeelFittingViewerProps) {
  const [view, setView] = useState<FittingView>("front");
  const [turn, setTurn] = useState(0);
  const { mesh, failed } = useDeelMannequin(request);
  const shown = useMemo(() => (mesh ? mannequinMeshes(mesh) : []), [mesh]);
  const worn = useMemo(() => (mesh ? deelWornMesh(draft, mesh, design, sleeveCm, neckCm) : null), [mesh, draft, design, sleeveCm, neckCm]);
  const pick = (next: FittingView) => {
    setView(next);
    setTurn((count) => count + 1);
  };

  return (
    <div className="relative h-[72vh] min-h-[480px] overflow-hidden rounded-2xl border border-line bg-[#f4f1eb]">
      <Canvas camera={{ position: [0, 1.05, VIEWER.cameraDistance], fov: VIEWER.fov }} dpr={[1, 2]}>
        <DeelFittingScene mannequin={shown} worn={worn} colours={colours} view={view} turn={turn} />
      </Canvas>
      {!mesh && (
        <p role={failed ? "alert" : "status"} className="absolute inset-x-0 top-1/2 text-center text-[14px] text-ink-2">
          {failed ? text.failed : text.loading}
        </p>
      )}
      <div className="absolute top-3 left-3 flex gap-1 rounded-full border border-line bg-white/90 p-1 shadow-sm">
        {VIEWS.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => pick(name)}
            aria-pressed={view === name}
            className={`h-9 rounded-full px-4 text-[13.5px] font-medium transition ${view === name ? "bg-ink text-paper" : "text-ink hover:bg-[#efe9dd]"}`}
          >
            {text.views[name]}
          </button>
        ))}
      </div>
      <p className="absolute right-3 bottom-3 rounded-full bg-white/85 px-3 py-1 text-[12px] text-ink-2">{text.rotateHint}</p>
      <p className="absolute bottom-3 left-3 max-w-[46ch] text-[11.5px] leading-snug text-ink-3">{text.note}</p>
    </div>
  );
}
