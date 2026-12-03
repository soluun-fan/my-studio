"use client";

import PanelResizer from "@/components/workspace/PanelResizer";
import PanelSection from "@/components/workspace/PanelSection";
import type { WorkspacePiece } from "@/types/dressWorkspace";
import type { Dictionary } from "@/types/i18n";
import ObjectBrowser from "./ObjectBrowser";
import PropertyEditor from "./PropertyEditor";

type InspectorPanelProps = {
  visible?: boolean | null;
  width: number;
  onResize: (event: React.PointerEvent) => void;
  pieces: WorkspacePiece[];
  selection: {
    selectedPieceId: string | null;
    hoveredEdgeId: string | null;
    hiddenPieceIds: string[];
    selectPiece: (pieceId: string | null) => void;
    hoverEdge: (edgeId: string | null) => void;
    togglePieceHidden: (pieceId: string) => void;
  };
  onFocusPiece: (pieceId: string) => void;
  validation: React.ReactNode;
  reference?: React.ReactNode;
  text: Dictionary["dress"]["workspace"];
};

/** Right panel: object browser, property editor of the selection, validation and (block view) reference tables. */
export default function InspectorPanel({ visible, width, onResize, pieces, selection, onFocusPiece, validation, reference, text }: InspectorPanelProps) {
  const selectedPiece = pieces.find((piece) => piece.id === selection.selectedPieceId) ?? null;
  return (
    <aside style={{ width }} className={`${(visible === null || visible === undefined) ? "hidden lg:block" : visible ? "block" : "hidden"} absolute inset-y-0 right-0 z-20 max-w-[85vw] shrink-0 overflow-y-auto border-l border-line bg-surface lg:relative lg:z-auto`}>
      <PanelResizer edge="left" label={text.panels.properties} onPointerDown={onResize} />
      <PanelSection title={text.panels.objects} meta={pieces.length}>
        <ObjectBrowser
          pieces={pieces}
          selectedPieceId={selection.selectedPieceId}
          hiddenPieceIds={selection.hiddenPieceIds}
          text={text.objects}
          onSelect={selection.selectPiece}
          onFocus={onFocusPiece}
          onToggleHidden={selection.togglePieceHidden}
        />
      </PanelSection>
      <PanelSection title={text.panels.properties} meta={selectedPiece?.name}>
        <PropertyEditor piece={selectedPiece} hoveredEdgeId={selection.hoveredEdgeId} text={text.properties} onHoverEdge={selection.hoverEdge} />
      </PanelSection>
      <PanelSection title={text.panels.validation}>{validation}</PanelSection>
      {reference && (
        <PanelSection title={text.panels.reference} defaultOpen={false}>
          {reference}
        </PanelSection>
      )}
    </aside>
  );
}
