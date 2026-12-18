import type { StudioCommandId, StudioMenuEntry, StudioMenuKey } from "@/types/studioCommands";

/** What the 3D window shows (CLO's 3D Garment › Display): render only, never the simulation. */
const DISPLAY: StudioCommandId[] = ["display.outlines", "display.seams", "display.stitches", "display.internalLines", "display.mesh", "display.avatar", "display.xray"];

/**
 * The studio's menus after File and Edit, laid out as CLO's: every command, with its shortcut. A command no window has
 * registered yet (a tool still to be built) shows greyed out. Single-key shortcuts are pressed through `useMenuShortcuts`.
 */
export const STUDIO_MENUS: { key: StudioMenuKey; entries: StudioMenuEntry[] }[] = [
  { key: "pattern2d", entries: [
    { id: "tool.select" }, { id: "tool.edit", shortcut: "Z" }, { id: "tool.transform", shortcut: "A" }, { id: "tool.curvePoint", shortcut: "V" },
    { id: "tool.addPoint", shortcut: "X" }, { id: "points.reset" },
    { id: "select.all", shortcut: "Ctrl+A", separatorBefore: true }, { id: "select.none", shortcut: "Esc" }, { id: "piece.copy", shortcut: "Ctrl+C" },
    { id: "piece.paste", shortcut: "Ctrl+V" }, { id: "piece.pasteMirror", shortcut: "Ctrl+Shift+V" }, { id: "piece.duplicate", shortcut: "Ctrl+D" },
    { id: "piece.delete", shortcut: "Del" },
    { id: "pattern.drawnOnly", separatorBefore: true }, { id: "tool.polygon", shortcut: "H" }, { id: "tool.rectangle", shortcut: "S" }, { id: "tool.ellipse" },
    { id: "tool.internalLine", shortcut: "G" }, { id: "tool.dart" }, { id: "tool.notch" },
    { id: "pattern.seamAllowance", separatorBefore: true }, { id: "pattern.symmetric" }, { id: "pattern.slashSpread" }, { id: "pattern.pleats" },
    { id: "pattern.cutSew" }, { id: "pattern.grainLine" }, { id: "pattern.grading" }, { id: "pattern.measure" }, { id: "pattern.importDxf" },
    { id: "pattern.marker", separatorBefore: true },
    { id: "pattern.dimensions", separatorBefore: true }, { id: "pattern.zoomIn", shortcut: "+" }, { id: "pattern.zoomOut", shortcut: "-" },
    { id: "pattern.zoomFit", shortcut: "0" },
  ] },
  { key: "garment3d", entries: [
    { id: "sim.toggle", shortcut: "Space" }, { id: "quality.fast", submenu: "quality" }, { id: "quality.normal", submenu: "quality" }, { id: "quality.fitting", submenu: "quality" },
    { id: "tool.move", shortcut: "Q", separatorBefore: true }, { id: "tool.pin", shortcut: "W" }, { id: "pins.remove" }, { id: "tool.foldArrange" },
    { id: "tool.tack" }, { id: "garment.measure" }, { id: "garment.ease" }, { id: "tool.arrange", shortcut: "Shift+F" }, { id: "arrange.reset" }, { id: "tool.movePiece" }, { id: "piece.resetPlace" }, { id: "tool.pen3d", separatorBefore: true }, { id: "pen.flatten" },
    { id: "piece.freeze", separatorBefore: true }, { id: "piece.deactivate" }, { id: "piece.solidify" }, { id: "piece.strengthen" },
    { id: "piece.hide" }, { id: "piece.layer" },
    { id: "view.front", shortcut: "1", separatorBefore: true }, { id: "view.side", shortcut: "3" }, { id: "view.back", shortcut: "2" },
    { id: "view.detail" }, { id: "view.explode" },
    ...DISPLAY.map((id, k): StudioMenuEntry => ({ id, submenu: "display", separatorBefore: k === 0 })),
  ] },
  { key: "avatar", entries: [
    { id: "tool.pose", shortcut: "E" }, { id: "avatar.legPose" }, { id: "avatar.savePose" },
    { id: "pose.relaxed", separatorBefore: true }, { id: "pose.a_pose" }, { id: "pose.hands_on_hips" }, { id: "pose.crossed" }, { id: "pose.walking" },
    { id: "avatar.body", separatorBefore: true }, { id: "avatar.form" }, { id: "avatar.reset" }, { id: "avatar.tapes" }, { id: "avatar.fittingSuit" },
  ] },
  { key: "materials", entries: [
    { id: "fabric.resetPhysics" }, { id: "fabric.resetLook" }, { id: "colourway.add" },
    { id: "fabric.custom", separatorBefore: true }, { id: "fabric.upload" }, { id: "fabric.graphic" },
  ] },
  { key: "sewing", entries: [
    { id: "sew.segment", shortcut: "N" }, { id: "sew.free", shortcut: "M" }, { id: "sew.turned", shortcut: "'" }, { id: "sew.topstitch" }, { id: "sew.button" }, { id: "sew.zipper" }, { id: "sew.zipperClosed" }, { id: "sew.tie" }, { id: "belt.leather", submenu: "belt" }, { id: "belt.suede", submenu: "belt" }, { id: "belt.webbing", submenu: "belt" }, { id: "belt.elastic", submenu: "belt" }, { id: "sew.multi" }, { id: "sew.check" }, { id: "sew.show" },
  ] },
  { key: "render", entries: [
    { id: "render.picture" }, { id: "render.turntable" }, { id: "render.still" },
    { id: "export.glb", separatorBefore: true }, { id: "export.obj" }, { id: "export.dxf" }, { id: "export.techPack" },
  ] },
  { key: "animation", entries: [{ id: "anim.timeline" }, { id: "anim.record" }, { id: "anim.play" }] },
  { key: "settings", entries: [
    { id: "settings.dark" }, { id: "settings.lang.mn", separatorBefore: true }, { id: "settings.lang.en" },
    { id: "settings.units", separatorBefore: true }, { id: "settings.grid" }, { id: "settings.snap" }, { id: "settings.free", separatorBefore: true },
  ] },
  { key: "help", entries: [{ id: "help.shortcuts", shortcut: "?" }, { id: "help.construction" }] },
];
