import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GirthTape } from "@/types/tape";
import TapeLabel from "./TapeLabel";
import TapeLoopLine from "./TapeLoopLine";

/** The garment's tape in the logo pink, the body's in blue: both drawn through the cloth, so the body's shows under it. */
const GARMENT_TAPE = "#ff4f8b";
const BODY_TAPE = "#2f9be0";

const cm = (metres: number) => (metres * 100).toFixed(1);

/** A girth tape: round the garment and round the body at one height, with both lengths and the ease between them in cm. */
export default function TapeRing({ tape, number }: { tape: GirthTape; number: number }) {
  const dictionary = useDictionary(), t = dictionary.toolbar, unit = dictionary.pattern.units.cm;
  const { garment, body, y } = tape;
  const lines = [
    `${number}. ${t.tapeGarment} ${garment ? `${cm(garment.girth)} ${unit}` : "—"}`,
    `${t.tapeBody} ${body ? `${cm(body.girth)} ${unit}` : "—"}`,
  ];
  if (garment && body) {
    const ease = garment.girth - body.girth;
    lines.push(`${t.tapeEase} ${ease >= 0 ? "+" : "−"}${cm(Math.abs(ease))} ${unit}`);
  }
  const outer = [...(garment?.points ?? []), ...(body?.points ?? [])].reduce((right, point) => (point[0] > right[0] ? point : right), [-Infinity, 0]);
  return (
    <group>
      {garment && <TapeLoopLine loop={garment} y={y} color={GARMENT_TAPE} />}
      {body && <TapeLoopLine loop={body} y={y} color={BODY_TAPE} />}
      <TapeLabel position={[outer[0] + 0.02, y, outer[1]]} lines={lines} tone="girth" />
    </group>
  );
}
