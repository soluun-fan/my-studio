import type { CameraView } from "@/types/garment3d";

const BODY: Record<"front" | "side" | "back", string> = {
  front: "M3.5 14.5V9.5Q3.5 7 6 7H10Q12.5 7 12.5 9.5V14.5",
  side: "M6 14.5V9.5Q6 7 8 7Q10 7 10 9.5V14.5M10 3.5H11.2",
  back: "M3.5 14.5V9.5Q3.5 7 6 7H10Q12.5 7 12.5 9.5V14.5M8 8.5V14.5",
};

/** A small figure seen from the front, the side or the back, for the camera buttons. */
export default function ViewIcon({ view }: { view: Exclude<CameraView, "detail"> }) {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" aria-hidden>
      <circle cx={8} cy={3.6} r={2} />
      <path d={BODY[view]} />
    </svg>
  );
}
