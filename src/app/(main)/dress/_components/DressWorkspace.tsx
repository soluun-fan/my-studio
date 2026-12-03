"use client";

import { useState } from "react";
import PanelResizer from "@/components/workspace/PanelResizer";
import WindowFrame from "@/components/workspace/WindowFrame";
import { useTheme } from "@/lib/theme/useTheme";
import type { LayerId, WorkspacePiece, WorkspaceSheet, WorkspaceStatus, WorkspaceTool } from "@/types/dressWorkspace";
import type { Dictionary, Locale } from "@/types/i18n";
import { partnerEdgeId } from "../_features/partnerEdgeId";
import { selectionCss } from "../_features/selectionCss";
import { useContextMenu } from "../_features/useContextMenu";
import { useLayerVisibility } from "../_features/useLayerVisibility";
import { usePanelWidth } from "../_features/usePanelWidth";
import { useViewport } from "../_features/useViewport";
import { useWorkspaceSelection } from "../_features/useWorkspaceSelection";
import { useWorkspaceShortcuts } from "../_features/useWorkspaceShortcuts";
import { PanelLeft, PanelRight } from "lucide-react";
import DressStatusBar from "./DressStatusBar";
import DressToolStrip from "./DressToolStrip";
import InspectorPanel from "./InspectorPanel";
import LayerToggleBar from "./LayerToggleBar";
import type { ModeOption } from "./ModeSwitch";
import PatternViewport from "./PatternViewport";
import PieceContextMenu from "./PieceContextMenu";

type DressWorkspaceProps = {
  text: Dictionary["dress"];
  profileLabel?: string;
  locale: Locale;
  modes: ModeOption[];
  currentMode: string;
  sheetTitle: string;
  designPanel: React.ReactNode;
  flat: React.ReactNode;
  sheet: React.ReactNode;
  sheetSize: WorkspaceSheet;
  pieces: WorkspacePiece[];
  layers: LayerId[];
  status: WorkspaceStatus | null;
  validation: React.ReactNode;
  reference?: React.ReactNode;
};

const FOCUS_MARGIN_MM = 40;

/**
 * The dress studio as a pro pattern-CAD workspace: menu bar, tool strip, design panel, flat window, 2D pattern
 * window with layer bar, inspector (objects · properties · validation) and status bar. Selection is shared by the
 * canvas, the object browser and the property editor.
 */
export default function DressWorkspace(props: DressWorkspaceProps) {
  const { text, pieces, layers } = props;
  const w = text.workspace;
  const theme = useTheme();
  const [showDesign, setShowDesign] = useState<boolean | null>(null);
  const [showInspector, setShowInspector] = useState<boolean | null>(null);
  const [tool, setTool] = useState<WorkspaceTool>("select");
  const selection = useWorkspaceSelection();
  const layerVisibility = useLayerVisibility();
  const viewport = useViewport(props.sheetSize, tool);
  const contextMenu = useContextMenu();
  const leftPanel = usePanelWidth(288, "left");
  const rightPanel = usePanelWidth(272, "right");

  const focusPiece = (pieceId: string) => {
    const piece = pieces.find((candidate) => candidate.id === pieceId);
    if (!piece) return;
    const { x, y, width, height } = piece.bounds;
    viewport.frame({ x: x - FOCUS_MARGIN_MM, y: y - FOCUS_MARGIN_MM, width: width + 2 * FOCUS_MARGIN_MM, height: height + 2 * FOCUS_MARGIN_MM });
    selection.selectPiece(pieceId);
  };
  const viewActions = { fit: viewport.fit, actualSize: viewport.actualSize, zoomIn: viewport.zoomIn, zoomOut: viewport.zoomOut, toggleTheme: theme.toggleTheme };
  useWorkspaceShortcuts({
    ...viewActions,
    toggleLayerAt: (index) => layers[index] && layerVisibility.toggleLayer(layers[index]),
    clearSelection: () => selection.selectPiece(null),
    setTool,
  });

  const styles = selectionCss({
    selectedPieceId: selection.selectedPieceId,
    hoveredEdgeId: selection.hoveredEdgeId,
    partnerEdgeId: partnerEdgeId(pieces, selection.hoveredEdgeId),
    hiddenPieceIds: selection.hiddenPieceIds,
  });

  return (
    <div className={`uran ${theme.isDark ? "" : "light"} flex h-full flex-col overflow-hidden bg-app font-sans text-ink`}>
      <DressToolStrip text={w.tools} tool={tool} isDark={theme.isDark} onTool={setTool} actions={viewActions} />
      <div className="flex items-center gap-2 border-b border-line bg-surface px-3 py-1.5 text-xs text-ink-2">
        <button aria-label={w.panels.design} aria-pressed={showDesign ?? false} onClick={() => setShowDesign((v) => !v)} className="flex items-center gap-2 rounded p-1.5 hover:bg-surface-2"><PanelLeft className="size-4" />{w.panels.design}</button>
        <span className="flex-1 truncate">{w.properties.hoverHint}</span>
        <button aria-label={w.panels.properties} onClick={() => setShowInspector((v) => !v)} className="rounded p-1.5 hover:bg-surface-2"><PanelRight className="size-4" /></button>
      </div>
      <div className="relative flex min-h-0 flex-1">
        <aside style={{ width: leftPanel.width }} className={`${showDesign === null ? "hidden md:block" : showDesign ? "block" : "hidden"} absolute inset-y-0 left-0 z-20 max-w-[85vw] shrink-0 overflow-y-auto border-r border-line bg-surface md:relative md:z-auto`}>
          {props.designPanel}
          <PanelResizer edge="right" label={w.panels.design} onPointerDown={leftPanel.startResize} />
        </aside>
        <main className="flex min-w-0 flex-1 gap-px bg-line">
          <WindowFrame title={props.sheetTitle} className="flex-1" actions={<span className="text-[11px] text-ink-3 tabular-nums">{Math.round(viewport.view.zoom * 100)} %</span>}>
            <PatternViewport
              onContainer={viewport.setContainer}
              view={viewport.view}
              onPanStart={viewport.onPointerDown}
              onPanMove={viewport.onPointerMove}
              onPanEnd={viewport.onPointerUp}
              tool={tool}
              hiddenLayers={layerVisibility.hiddenLayers}
              selectionStyles={styles}
              onSelectPiece={selection.selectPiece}
              onHoverEdge={selection.hoverEdge}
              onPieceMenu={contextMenu.openMenu}
            >
              {props.sheet}
            </PatternViewport>
            <LayerToggleBar layers={layers} names={w.layers} isShown={layerVisibility.isShown} onToggle={layerVisibility.toggleLayer} />
          </WindowFrame>
        </main>
        <InspectorPanel
          visible={showInspector}
          width={rightPanel.width}
          onResize={rightPanel.startResize}
          pieces={pieces}
          selection={selection}
          onFocusPiece={focusPiece}
          validation={props.validation}
          reference={props.reference}
          text={w}
        />
      </div>
      <DressStatusBar status={props.status} pieceCount={pieces.length} zoom={viewport.view.zoom} text={{ ...w.status, profile: props.profileLabel ?? w.status.profile }} />
      <PieceContextMenu menu={contextMenu.menu} text={w.context} onFocus={focusPiece} onHide={selection.togglePieceHidden} onShowAll={selection.showAllPieces} />
    </div>
  );
}
