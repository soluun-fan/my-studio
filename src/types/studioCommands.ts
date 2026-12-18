/** The studio's menu commands (CLO's menus): each has one id, a label in both languages and, where it has one, a shortcut. */
export type StudioMenuKey = "view" | "pattern2d" | "garment3d" | "avatar" | "materials" | "sewing" | "settings" | "help";

export type StudioCommandId =
  // 2D pattern
  | "tool.select" | "tool.edit" | "points.reset" | "pattern.dimensions" | "pattern.zoomIn" | "pattern.zoomOut" | "pattern.zoomFit"
  | "tool.transform" | "tool.curvePoint" | "tool.addPoint" | "tool.polygon" | "tool.rectangle" | "tool.ellipse" | "tool.internalLine"
  | "tool.dart" | "tool.notch" | "pattern.seamAllowance" | "pattern.symmetric" | "pattern.slashSpread" | "pattern.pleats"
  | "pattern.cutSew" | "pattern.grading" | "pattern.measure" | "pattern.grainLine" | "pattern.importDxf"
  | "pattern.marker" | "select.all" | "select.none" | "piece.copy" | "piece.paste" | "piece.pasteMirror" | "piece.duplicate" | "piece.delete"
  // 3D garment
  | "sim.toggle" | "tool.move" | "tool.pin" | "pins.remove" | "view.front" | "view.side" | "view.back"
  | "sim.quality" | "piece.freeze" | "piece.deactivate" | "piece.solidify" | "piece.strengthen" | "piece.hide" | "piece.layer"
  | "tool.foldArrange" | "tool.tack" | "garment.measure" | "garment.ease" | "arrange.reset"
  | "display.outlines" | "display.seams" | "display.stitches" | "display.internalLines" | "display.avatar" | "display.xray"
  // avatar
  | "avatar.reset" | "avatar.form" | "avatar.body" | "avatar.fittingSuit" | "avatar.tapes"
  // materials
  | "fabric.resetPhysics" | "fabric.custom"
  // sewing
  | "sew.segment" | "sew.free" | "sew.topstitch" | "sew.multi" | "sew.check" | "sew.show"
  // export
  | "export.techPack"
  // settings
  | "settings.units" | "settings.grid" | "settings.snap" | "settings.free"
  // help
  | "help.shortcuts";

/** What a command can do now: whether it is available and, for a toggle or a choice, whether it is on. */
export type CommandState = { isEnabled: boolean; isChecked?: boolean };

/** A command as a window registers it: what it does and its present state. */
export type StudioCommand = CommandState & { run: () => void };

/** A submenu of a menu, as CLO's 3D Garment › Display. */
export type StudioSubmenuKey = "display";

/** A menu entry: its command, its shortcut as shown (and pressed, for single keys), a rule above it and the submenu it is in. */
export type StudioMenuEntry = { id: StudioCommandId; shortcut?: string; separatorBefore?: boolean; submenu?: StudioSubmenuKey };
