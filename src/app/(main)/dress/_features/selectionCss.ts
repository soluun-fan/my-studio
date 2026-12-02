type SelectionCssInput = {
  selectedPieceId: string | null;
  hoveredEdgeId: string | null;
  partnerEdgeId: string | null;
  hiddenPieceIds: string[];
};

const quote = (id: string) => JSON.stringify(id);

/** CSS for the current selection, injected next to the server-rendered SVG (ids come from our own data). */
export function selectionCss({ selectedPieceId, hoveredEdgeId, partnerEdgeId, hiddenPieceIds }: SelectionCssInput): string {
  const rules: string[] = [];
  if (selectedPieceId) {
    rules.push(
      `[data-piece-id=${quote(selectedPieceId)}] .piece-edge{stroke:var(--select);stroke-width:1.4}`,
      `[data-piece-id=${quote(selectedPieceId)}] .piece-fill{filter:brightness(1.15)}`,
    );
  }
  for (const edgeId of [hoveredEdgeId, partnerEdgeId]) {
    if (edgeId) rules.push(`[data-edge-id=${quote(edgeId)}]{stroke:var(--accent);stroke-opacity:1;stroke-width:2.4}`);
  }
  for (const pieceId of hiddenPieceIds) rules.push(`[data-piece-id=${quote(pieceId)}]{display:none}`);
  return rules.join("\n");
}
