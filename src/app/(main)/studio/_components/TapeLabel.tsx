import { Html } from "@react-three/drei";

type TapeLabelProps = { position: [number, number, number]; lines: string[]; tone: "girth" | "length" };

/** A tape's reading written beside it in the 3D window, never in the way of clicks. */
export default function TapeLabel({ position, lines, tone }: TapeLabelProps) {
  return (
    <Html position={position} style={{ pointerEvents: "none" }} zIndexRange={[20, 0]}>
      <div className={`ml-2 -translate-y-1/2 rounded-md border bg-surface/90 px-2 py-1 text-[11.5px] leading-snug whitespace-nowrap text-ink shadow-sm backdrop-blur ${tone === "girth" ? "border-accent" : "border-select"}`}>
        {lines.map((line) => <p key={line}>{line}</p>)}
      </div>
    </Html>
  );
}
