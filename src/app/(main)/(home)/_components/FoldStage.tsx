"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/types/i18n";
import type { DeelShapes } from "../_features/deelShapes";
import { useFold } from "../_features/useFold";
import FoldControls from "./FoldControls";
import FoldLoupe from "./FoldLoupe";
import FoldPanel from "./FoldPanel";

type FoldStageProps = { shapes: DeelShapes; text: Dictionary["home"]["hero"] };

const shade = (degrees: number) => `brightness(${(0.62 + 0.38 * Math.abs(Math.cos((degrees * Math.PI) / 180))).toFixed(3)})`;

/**
 * Hero stage: the real deel quarter block as cloth. It unfolds over the centre fold, then over the shoulder fold
 * (CSS 3D on the 2D pattern pieces; no WebGL), and a loupe then marks point A where the draft begins.
 */
export default function FoldStage({ shapes, text }: FoldStageProps) {
  const { progress, max, animateTo, set, dragHandlers } = useFold();
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  const { width: W, height: H } = shapes;
  const scale = Math.max(0.01, Math.min((size.width - 8) / (2 * W + 40), (size.height - 16) / (2 * H + 40)));
  // Keep what is visible centred while folded: the left half spans −W·c, the back half −H·s.
  const centreOpen = Math.min(1, progress);
  const shoulderOpen = Math.min(1, Math.max(0, progress - 1));
  const anchor = { x: size.width / 2 - ((1 - centreOpen) * W * scale) / 2, y: size.height / 2 - ((1 - shoulderOpen) * H * scale) / 2 };
  const centreTurn = -180 * (1 - Math.min(1, progress));
  const shoulderTurn = 180 * (1 - Math.max(0, progress - 1));
  const box = (left: number, top: number, w: number, h: number) => ({ left: left * scale, top: top * scale, width: w * scale, height: h * scale });
  const leftHalf = { ...box(-W, 0, W, H), transformOrigin: "100% 50%", transform: `rotateY(${centreTurn}deg)`, filter: shade(centreTurn) };
  const radius = Math.max(52, Math.min(84, size.width * 0.12));
  const loupe = { x: size.width - radius - 6, y: radius + 6 };
  const ringOpacity = Math.max(0, (progress - 1.75) / 0.25);

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={setNode}
        {...dragHandlers}
        role="img"
        aria-label={text.stageLabel}
        className="relative h-[150vw] max-h-[760px] cursor-grab touch-none select-none [perspective:2600px] active:cursor-grabbing sm:h-[120vw] lg:h-[min(78vh,760px)]"
      >
        {size.width > 0 && (
          <div className="absolute [transform-style:preserve-3d]" style={{ left: anchor.x, top: anchor.y }}>
            <div
              className="absolute [transform-style:preserve-3d]"
              style={{
                ...box(-W, -H, 2 * W, H),
                transformOrigin: "50% 100%",
                transform: `rotateX(${shoulderTurn}deg)`,
                filter: shade(shoulderTurn),
                visibility: progress > 1.001 ? "visible" : "hidden",
              }}
            >
              <FoldPanel side="inside" mirror shape={shapes.back} viewBox={`${-W} ${-H} ${W} ${H}`} style={{ ...leftHalf, top: 0, left: 0 }} />
              <FoldPanel side="inside" shape={shapes.back} viewBox={`0 ${-H} ${W} ${H}`} style={box(W, 0, W, H)} />
            </div>
            <FoldPanel side="outside" mirror shape={shapes.front} viewBox={`${-W} 0 ${W} ${H}`} style={leftHalf}>
              <path d={shapes.innerNeck} fill="none" stroke="var(--gold)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            </FoldPanel>
            <FoldPanel side="outside" shape={shapes.front} viewBox={`0 0 ${W} ${H}`} style={box(0, 0, W, H)}>
              <path d={shapes.enger} fill="none" stroke="var(--gold)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
              {[shapes.waist, shapes.hip].map((guide) => (
                <path key={guide} d={guide} fill="none" stroke="var(--gold)" strokeOpacity={0.5} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
              ))}
            </FoldPanel>
            <svg aria-hidden viewBox={`${-W} ${-H} ${2 * W} ${2 * H}`} className="absolute overflow-visible" style={{ ...box(-W, -H, 2 * W, 2 * H), opacity: ringOpacity }}>
              <path d={shapes.neckRing} fill="none" stroke="var(--gold)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        )}
        {size.width > 0 && <FoldLoupe neckRing={shapes.neckRing} anchor={anchor} centre={loupe} radius={radius} opacity={ringOpacity} label={text.loupe} />}
      </div>
      <FoldControls progress={progress} max={max} text={text} onStep={(target) => animateTo(target)} onSlide={set} />
    </div>
  );
}
