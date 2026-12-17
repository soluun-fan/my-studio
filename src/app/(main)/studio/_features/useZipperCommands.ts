"use client";

import type { Dispatch, SetStateAction } from "react";
import { withZippersClosed } from "@/lib/trims/withZippersClosed";
import { zipperOfSeam } from "@/lib/trims/zipperOfSeam";
import type { GarmentSpec } from "@/types/pattern";
import { useRegisterCommands } from "./useRegisterCommands";

/**
 * Sewing ▸ Zipper from seam (G2, ready-made): the seam picked in the seam list or the sewing tool becomes a zipper, zipped up;
 * greyed without a seam sewn by hand, one span a side. Sewing ▸ Zippers closed opens or zips up every zipper, ticked while closed.
 */
export function useZipperCommands(spec: GarmentSpec, setSpec: Dispatch<SetStateAction<GarmentSpec>>, pickedSeam: string | null) {
  const canZip = pickedSeam !== null && zipperOfSeam(spec, pickedSeam) !== undefined;
  const isClosed = (spec.zippers ?? []).some(({ closed }) => closed > 0);
  useRegisterCommands({
    "sew.zipper": { run: () => pickedSeam && setSpec((prev) => zipperOfSeam(prev, pickedSeam) ?? prev), isEnabled: canZip },
    "sew.zipperClosed": { run: () => setSpec((prev) => withZippersClosed(prev, !isClosed)), isEnabled: Boolean(spec.zippers?.length), isChecked: isClosed },
  });
}
