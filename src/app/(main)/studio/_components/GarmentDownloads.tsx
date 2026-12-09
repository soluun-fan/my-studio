import { Box, ImageDown, RotateCw } from "lucide-react";
import { useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { downloadFile } from "@/lib/projects/downloadFile";
import type { DrapedGarment } from "@/types/drape";
import type { FabricDye } from "@/types/fabric";
import { garmentFileName } from "../_features/garmentFileName";
import { garmentGlb } from "../_features/garmentGlb";

type GarmentDownloadsProps = { garment: DrapedGarment; dye: FabricDye; name: string; hasFailed: boolean; isFilming: boolean; onPicture: () => void; onFilm: () => void };

const button = "flex h-8 items-center gap-2 rounded-md border border-line bg-surface/90 px-3 text-[12.5px] font-semibold text-ink backdrop-blur transition hover:bg-surface-2";

/** Saves the garment as a picture of the view (.png), a film of it going once round (turntable), or a 3D file other programs open (.glb). */
export default function GarmentDownloads({ garment, dye, name, hasFailed, isFilming, onPicture, onFilm }: GarmentDownloadsProps) {
  const t = useDictionary().studio3d.download;
  const [hasModelFailed, setHasModelFailed] = useState(false);
  const saveModel = async () => {
    try {
      downloadFile(await garmentGlb(garment, dye, name), garmentFileName(name, "glb"), "model/gltf-binary");
      setHasModelFailed(false);
    } catch {
      setHasModelFailed(true);
    }
  };
  return (
    <div className="absolute right-3 bottom-[6.25rem] z-10 flex flex-col items-end gap-1">
      <div className="flex gap-2">
        <button type="button" onClick={onPicture} title={t.pictureHint} className={button}>
          <ImageDown className="size-4" aria-hidden />
          <span className="max-sm:sr-only">{t.picture}</span>
        </button>
        <button type="button" onClick={onFilm} disabled={isFilming} title={t.turntableHint} className={`${button} disabled:opacity-60`}>
          <RotateCw className={`size-4 ${isFilming ? "animate-spin" : ""}`} aria-hidden />
          <span className="max-sm:sr-only">{isFilming ? t.filming : t.turntable}</span>
        </button>
        <button type="button" onClick={saveModel} title={t.hint} className={button}>
          <Box className="size-4" aria-hidden />
          <span className="max-sm:sr-only">{t.label}</span>
        </button>
      </div>
      {(hasFailed || hasModelFailed) && <p role="alert" className="rounded-md border border-line bg-surface/90 px-2 py-1 text-[12px] text-bad">{t.failed}</p>}
    </div>
  );
}
