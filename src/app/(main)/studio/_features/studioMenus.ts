import type { StudioMenuEntry, StudioMenuKey } from "@/types/studioCommands";

/**
 * The studio's menus after File and Edit, laid out as CLO's: every command, with its shortcut. A command still to be built
 * (`PLANNED_COMMANDS`) stays listed here but is left out of the menus (`shownStudioMenus`). Single-key shortcuts are pressed through `useMenuShortcuts`.
 */
export const STUDIO_MENUS: { key: StudioMenuKey; entries: StudioMenuEntry[] }[] = [
  { key: "view", entries: [
    { id: "view.front", shortcut: "1" }, { id: "view.side", shortcut: "3" }, { id: "view.back", shortcut: "2" },
  ] },
  { key: "pattern2d", entries: [
    { id: "tool.select" }, { id: "tool.edit", shortcut: "Z" }, { id: "tool.transform", shortcut: "A" }, { id: "tool.curvePoint", shortcut: "V" },
    { id: "tool.addPoint", shortcut: "X" }, { id: "points.reset" },
    { id: "select.all", shortcut: "Ctrl+A", separatorBefore: true }, { id: "select.none", shortcut: "Esc" }, { id: "piece.copy", shortcut: "Ctrl+C" },
    { id: "piece.paste", shortcut: "Ctrl+V" }, { id: "piece.pasteMirror", shortcut: "Ctrl+Shift+V" }, { id: "piece.duplicate", shortcut: "Ctrl+D" },
    { id: "piece.delete", shortcut: "Del" },
    { id: "pattern.drawnOnly", separatorBefore: true }, { id: "tool.polygon", shortcut: "H" }, { id: "tool.rectangle", shortcut: "S" },
    { id: "tool.internalLine", shortcut: "G" }, { id: "tool.dart" }, { id: "tool.notch" },
    { id: "pattern.seamAllowance", separatorBefore: true }, { id: "pattern.symmetric" }, { id: "pattern.slashSpread" }, { id: "pattern.pleats" },
    { id: "pattern.cutSew" }, { id: "pattern.grainLine" }, { id: "pattern.grading" }, { id: "pattern.measure" }, { id: "pattern.importDxf" },
    { id: "pattern.marker", separatorBefore: true }, { id: "export.techPack" },
    { id: "pattern.dimensions", separatorBefore: true }, { id: "pattern.zoomIn", shortcut: "+" }, { id: "pattern.zoomOut", shortcut: "-" },
    { id: "pattern.zoomFit", shortcut: "0" },
  ] },
  { key: "garment3d", entries: [
    { id: "sim.toggle", shortcut: "Space" }, { id: "quality.fast", submenu: "quality" }, { id: "quality.normal", submenu: "quality" }, { id: "quality.fitting", submenu: "quality" },
    { id: "tool.foldArrange", separatorBefore: true }, { id: "garment.measure" }, { id: "garment.ease" }, { id: "tool.arrange", shortcut: "Shift+F" }, { id: "arrange.reset" }, { id: "tool.movePiece" }, { id: "piece.resetPlace" },
    { id: "piece.strengthen", separatorBefore: true }, { id: "piece.hide" },
  ] },
  { key: "avatar", entries: [
    { id: "avatar.body" }, { id: "avatar.form" }, { id: "avatar.reset" }, { id: "avatar.tapes" }, { id: "avatar.fittingSuit" },
  ] },
  { key: "sewing", entries: [
    { id: "sew.segment", shortcut: "N" }, { id: "sew.free", shortcut: "M" }, { id: "sew.turned", shortcut: "'" }, { id: "sew.zipper" }, { id: "sew.zipperClosed" }, { id: "sew.tie" }, { id: "belt.leather", submenu: "belt" }, { id: "belt.suede", submenu: "belt" }, { id: "belt.webbing", submenu: "belt" }, { id: "belt.elastic", submenu: "belt" }, { id: "sew.sidePockets" }, { id: "sew.multi" }, { id: "sew.check" }, { id: "sew.show" },
  ] },
  { key: "settings", entries: [
    { id: "settings.units" }, { id: "settings.grid" }, { id: "settings.snap" }, { id: "settings.free", separatorBefore: true },
  ] },
  { key: "help", entries: [{ id: "help.shortcuts", shortcut: "?" }] },
];
