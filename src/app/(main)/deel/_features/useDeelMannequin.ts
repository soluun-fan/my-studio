"use client";

import { useEffect, useState } from "react";
import { fetchMannequin } from "@/lib/mannequin/fetchMannequin";
import type { MannequinMesh, MannequinRequest } from "@/types/mannequin";

/** The mannequin for the wearer's measurements, from the studio's mannequin service; `failed` when it could not be made. */
export function useDeelMannequin(request: MannequinRequest) {
  const key = JSON.stringify(request);
  const [state, setState] = useState<{ key: string; mesh: MannequinMesh | null; failed: boolean }>({ key: "", mesh: null, failed: false });

  useEffect(() => {
    let live = true;
    fetchMannequin(JSON.parse(key) as MannequinRequest).then(
      (mesh) => live && setState({ key, mesh, failed: false }),
      () => live && setState({ key, mesh: null, failed: true }),
    );
    return () => {
      live = false;
    };
  }, [key]);

  return state.key === key ? { mesh: state.mesh, failed: state.failed } : { mesh: null, failed: false };
}
