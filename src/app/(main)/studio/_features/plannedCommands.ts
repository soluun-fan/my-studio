import type { StudioCommandId } from "@/types/studioCommands";

/**
 * Commands of the CLO plan that no window offers yet: kept in the catalogue (ids, labels, shortcuts) but left out of the
 * menus until they are built. A command that gets built is taken off this list in the same change that registers it.
 */
export const PLANNED_COMMANDS: ReadonlySet<StudioCommandId> = new Set<StudioCommandId>([
  // 2D Pattern
  "tool.internalLine", "tool.dart", "tool.notch", "pattern.seamAllowance", "pattern.symmetric", "pattern.slashSpread",
  "pattern.pleats", "pattern.cutSew", "pattern.grainLine", "pattern.grading", "pattern.measure", "pattern.importDxf",
  // 3D Garment
  "sim.quality", "tool.foldArrange", "display.stitches", "display.internalLines", "arrange.reset", "piece.strengthen", "piece.hide",
  // Avatar
  "avatar.tapes", "avatar.fittingSuit",
  // Materials
  "fabric.custom",
  // Sewing
  "sew.multi", "sew.check", "sew.show",
  // Export
  "export.techPack",
]);
