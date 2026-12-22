/** The studio's menu commands (CLO's menus): each has one id, a label in both languages and, where it has one, a shortcut. */
export type StudioMenuKey = "view" | "pattern2d" | "garment3d" | "avatar" | "sewing" | "settings" | "help";

export type StudioCommandId =
  // 2D pattern
  | "tool.select" | "tool.edit" | "points.reset" | "pattern.drawnOnly" | "pattern.dimensions" | "pattern.zoomIn" | "pattern.zoomOut" | "pattern.zoomFit"
  | "tool.transform" | "tool.curvePoint" | "tool.addPoint" | "tool.polygon" | "tool.rectangle" | "tool.internalLine"
  | "tool.dart" | "tool.notch" | "pattern.seamAllowance" | "pattern.symmetric" | "pattern.slashSpread" | "pattern.pleats"
  | "pattern.cutSew" | "pattern.grading" | "pattern.measure" | "pattern.grainLine" | "pattern.importDxf"
  | "pattern.marker" | "select.all" | "select.none" | "piece.copy" | "piece.paste" | "piece.pasteMirror" | "piece.duplicate" | "piece.delete"
  // 3D garment
  | "sim.toggle" | "view.front" | "view.side" | "view.back"
  | "quality.fast" | "quality.normal" | "quality.fitting" | "piece.strengthen" | "piece.hide"
  | "tool.foldArrange" | "garment.measure" | "garment.ease" | "tool.arrange" | "arrange.reset" | "tool.movePiece" | "piece.resetPlace"
  // avatar
  | "avatar.reset" | "avatar.form" | "avatar.body" | "avatar.fittingSuit" | "avatar.tapes"
  // materials
  // sewing
  | "sew.segment" | "sew.free" | "sew.turned" | "sew.zipper" | "sew.zipperClosed" | "sew.tie" | "belt.leather" | "belt.suede" | "belt.webbing" | "belt.elastic" | "sew.multi" | "sew.check" | "sew.show"
  // export
  | "export.techPack"
  // settings
  | "settings.units" | "settings.grid" | "settings.snap" | "settings.free"
  // workspace panels
  | "panel.trims"
  // edit (the top bar's Undo, for a "deleted · Undo" notice)
  | "edit.undo"
  // help
  | "help.shortcuts";

/** What a command can do now: whether it is available and, for a toggle or a choice, whether it is on. */
export type CommandState = { isEnabled: boolean; isChecked?: boolean };

/** A command as a window registers it: what it does and its present state. */
export type StudioCommand = CommandState & { run: () => void };

/** A submenu of a catalogue menu: the simulation quality, the belts. */
export type StudioSubmenuKey = "quality" | "belt";

/** A menu entry: its command, its shortcut as shown (and pressed, for single keys), a rule above it and the submenu it is in. */
export type StudioMenuEntry = { id: StudioCommandId; shortcut?: string; separatorBefore?: boolean; submenu?: StudioSubmenuKey };
