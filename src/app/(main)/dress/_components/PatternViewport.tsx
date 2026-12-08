"use client";

import type { WorkspaceTool } from "@/types/dressWorkspace";

type PatternViewportProps = {
  onContainer: (element: HTMLDivElement | null) => void;
  view: { zoom: number; x: number; y: number };
  onPanStart: (event: React.PointerEvent) => void;
  onPanMove: (event: React.PointerEvent) => void;
  onPanEnd: () => void;
  tool: WorkspaceTool;
  hiddenLayers: string[];
  selectionStyles: string;
  onSelectPiece: (pieceId: string | null) => void;
  onHoverEdge: (edgeId: string | null) => void;
  onPieceMenu: (menu: { x: number; y: number; pieceId: string }) => void;
  children: React.ReactNode;
};

const closestData = (target: EventTarget, attribute: string) =>
  (target as Element).closest(`[${attribute}]`)?.getAttribute(attribute) ?? null;

/**
 * The 2D canvas: the server-rendered sheet (true mm size) inside a pan/zoom transform. Clicks, hovers and
 * right-clicks are read from data-piece-id / data-edge-id, and selection is drawn by an injected stylesheet.
 */
export default function PatternViewport(props: PatternViewportProps) {
  const { onContainer, view, onPanStart, onPanMove, onPanEnd, tool, hiddenLayers, selectionStyles, onSelectPiece, onHoverEdge, onPieceMenu, children } = props;
  return (
    <div
      ref={onContainer}
      data-hidden={hiddenLayers.join(" ")}
      className={`cutting-mat absolute inset-0 overflow-hidden ${tool === "pan" ? "cursor-grab active:cursor-grabbing" : "cursor-default"}`}
      onPointerDown={onPanStart}
      onPointerMove={onPanMove}
      onPointerUp={onPanEnd}
      onClick={(event) => tool === "select" && onSelectPiece(closestData(event.target, "data-piece-id"))}
      onMouseOver={(event) => onHoverEdge(closestData(event.target, "data-edge-id"))}
      onMouseLeave={() => onHoverEdge(null)}
      onContextMenu={(event) => {
        const pieceId = closestData(event.target, "data-piece-id");
        if (!pieceId) return;
        event.preventDefault();
        onSelectPiece(pieceId);
        onPieceMenu({ x: event.clientX, y: event.clientY, pieceId });
      }}
    >
      <style>{selectionStyles}</style>
      <div
        className="absolute top-0 left-0 origin-top-left will-change-transform"
        style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}
      >
        {children}
      </div>
    </div>
  );
}
