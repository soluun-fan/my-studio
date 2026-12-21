import type { StudioCommandId } from "@/types/studioCommands";

/**
 * Commands of the CLO plan that no window offers yet: kept in the catalogue (ids, labels, shortcuts) but left out of the
 * menus until they are built. A command that gets built is taken off this list in the same change that registers it.
 */
export const PLANNED_COMMANDS: ReadonlySet<StudioCommandId> = new Set<StudioCommandId>([
  // 2D Pattern
  "tool.dart", "tool.notch", "pattern.slashSpread",
  "pattern.pleats", "pattern.grainLine", "pattern.grading", "pattern.measure", "pattern.importDxf",
  // 3D Garment
  "tool.foldArrange",
  // Avatar
  "avatar.tapes", "avatar.fittingSuit",
  // Sewing
  "sew.multi", "sew.check",
  // Export
  "export.techPack",
]);
