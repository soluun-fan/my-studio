import { EXTRA_READING_FIELDS } from "../extraReadingFields";
import { teePhotoReadingSchema } from "./teePhotoReadingSchema";

// The garment type (D-88) has its own small request too (`garmentTypeAsk`).
const LEFT_OUT = Object.fromEntries([...EXTRA_READING_FIELDS, "decorations", "garmentType"].map((field) => [field, true])) as Record<(typeof EXTRA_READING_FIELDS)[number] | "decorations" | "garmentType", true>;

/**
 * The answer the core reading is held to (D-87): the reading without the extras (`EXTRA_READING_FIELDS`, their own request) and the
 * decorations (D-86), so its grammar stays under Claude's limit. `tests/ai/askedGrammar` keeps it from growing.
 */
export const coreAskSchema = teePhotoReadingSchema.omit(LEFT_OUT);
