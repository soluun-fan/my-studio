type PanelResizerProps = { edge: "left" | "right"; label: string; onPointerDown: (event: React.PointerEvent) => void };

/** Drag handle on a side panel's inner edge. */
export default function PanelResizer({ edge, label, onPointerDown }: PanelResizerProps) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      onPointerDown={onPointerDown}
      className={`absolute top-0 z-20 h-full w-1.5 cursor-col-resize transition hover:bg-accent/50 ${edge === "right" ? "-right-0.5" : "-left-0.5"}`}
    />
  );
}
