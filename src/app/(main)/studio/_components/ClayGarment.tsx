import { Html } from "@react-three/drei";
import type { ReactNode } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { MannequinMesh } from "@/types/mannequin";
import { useClayDrag } from "../_features/useClayDrag";
import { useShape } from "../_features/useShape";

type ClayGarmentProps = { children: ReactNode; body: MannequinMesh | null; /** Shaping is on and the finished garment is shown. */ isOn: boolean };

/** The finished garment, which a press and drag shapes like clay (D-69), with what the drag changes read out beside the finger. */
export default function ClayGarment({ children, body, isOn }: ClayGarmentProps) {
  const shape = useShape(), t = useDictionary().shaping.clay;
  const { onPointerDown, readout } = useClayDrag(shape, body, t, isOn);
  return (
    <group onPointerDown={onPointerDown}>
      {children}
      {readout && (
        <Html position={readout.at} zIndexRange={[9, 5]} style={{ transform: "translate(-50%, calc(-100% - 14px))", pointerEvents: "none" }}>
          <div className="flex flex-col items-center gap-0.5 font-sans whitespace-nowrap select-none">
            <span className="rounded-md bg-ink px-2.5 py-1 text-[15px] font-semibold text-surface tabular-nums shadow-lg">{readout.text}</span>
            {readout.limit && <span className="rounded bg-surface/95 px-1.5 text-[11.5px] font-medium text-warn shadow-sm">{readout.limit}</span>}
          </div>
        </Html>
      )}
    </group>
  );
}
