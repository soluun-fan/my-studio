/** The studio's menu commands (CLO's menus): each has one id, a label in both languages and, where it has one, a shortcut. */
export type StudioMenuKey = "pattern2d" | "garment3d" | "avatar" | "materials" | "sewing" | "render" | "animation" | "settings" | "help";

export type StudioCommandId =
  // 2D pattern
  | "tool.select" | "tool.edit" | "points.reset" | "pattern.drawnOnly" | "pattern.dimensions" | "pattern.zoomIn" | "pattern.zoomOut" | "pattern.zoomFit"
  | "tool.transform" | "tool.curvePoint" | "tool.addPoint" | "tool.polygon" | "tool.rectangle" | "tool.ellipse" | "tool.internalLine"
  | "tool.dart" | "tool.notch" | "pattern.seamAllowance" | "pattern.symmetric" | "pattern.slashSpread" | "pattern.pleats"
  | "pattern.cutSew" | "pattern.grading" | "pattern.measure" | "pattern.grainLine" | "pattern.importDxf"
  | "pattern.marker" | "select.all" | "select.none" | "piece.copy" | "piece.paste" | "piece.pasteMirror" | "piece.duplicate" | "piece.delete"
  // 3D garment
  | "tool.pen3d" | "pen.flatten"
  | "sim.toggle" | "tool.move" | "tool.pin" | "pins.remove" | "view.detail" | "view.explode" | "view.front" | "view.side" | "view.back"
  | "quality.fast" | "quality.normal" | "quality.fitting" | "piece.freeze" | "piece.deactivate" | "piece.solidify" | "piece.strengthen" | "piece.hide" | "piece.layer"
  | "tool.foldArrange" | "tool.tack" | "garment.measure" | "garment.ease" | "tool.arrange" | "arrange.reset" | "tool.movePiece" | "piece.resetPlace"
  | "display.outlines" | "display.seams" | "display.stitches" | "display.internalLines" | "display.mesh" | "display.avatar" | "display.xray"
  // avatar
  | "tool.pose" | "pose.relaxed" | "pose.a_pose" | "pose.hands_on_hips" | "pose.crossed" | "pose.walking" | "avatar.reset"
  | "avatar.form" | "avatar.body" | "avatar.legPose" | "avatar.savePose" | "avatar.fittingSuit" | "avatar.tapes"
  // materials
  | "fabric.resetPhysics" | "fabric.resetLook" | "colourway.add" | "fabric.upload" | "fabric.graphic" | "fabric.custom"
  // sewing
  | "sew.segment" | "sew.free" | "sew.turned" | "sew.topstitch" | "sew.button" | "sew.zipper" | "sew.zipperClosed" | "sew.tie" | "belt.leather" | "belt.suede" | "belt.webbing" | "belt.elastic" | "sew.multi" | "sew.check" | "sew.show"
  // render
  | "render.picture" | "render.turntable" | "render.still" | "export.glb" | "export.obj" | "export.dxf" | "export.techPack"
  // animation
  | "anim.timeline" | "anim.record" | "anim.play"
  // settings
  | "settings.dark" | "settings.lang.mn" | "settings.lang.en" | "settings.units" | "settings.grid" | "settings.snap" | "settings.free"
  // workspace panels
  | "panel.trims"
  // help
  | "help.shortcuts" | "help.construction";

/** What a command can do now: whether it is available and, for a toggle or a choice, whether it is on. */
export type CommandState = { isEnabled: boolean; isChecked?: boolean };

/** A command as a window registers it: what it does and its present state. */
export type StudioCommand = CommandState & { run: () => void };

/** A submenu of a menu, as CLO's 3D Garment › Display. */
export type StudioSubmenuKey = "display" | "quality" | "belt";

/** A menu entry: its command, its shortcut as shown (and pressed, for single keys), a rule above it and the submenu it is in. */
export type StudioMenuEntry = { id: StudioCommandId; shortcut?: string; separatorBefore?: boolean; submenu?: StudioSubmenuKey };
