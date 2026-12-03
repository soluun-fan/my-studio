import { tornEdgePath } from "../../_features/tornEdgePath";

const TORN_PATH = tornEdgePath();

/** Torn-paper edge in the page colour, laid over the top or bottom of a patterned section. */
export default function TornEdge({ side }: { side: "top" | "bottom" }) {
  return (
    <svg
      viewBox="0 0 1200 16"
      preserveAspectRatio="none"
      aria-hidden
      className={`absolute inset-x-0 h-4 w-full fill-app ${side === "top" ? "top-0" : "bottom-0 -scale-y-100"}`}
    >
      <path d={TORN_PATH} />
    </svg>
  );
}
