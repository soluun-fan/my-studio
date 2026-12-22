import { z } from "zod";
import { EXTRA_READING_FIELDS } from "../extraReadingFields";
import { teePhotoReadingSchema } from "./teePhotoReadingSchema";

type ExtraField = (typeof EXTRA_READING_FIELDS)[number];
type Shape = typeof teePhotoReadingSchema.shape;
/** A field without its default: the asked answer must give it, so a reader that answers something else passes to the next. */
type Asked<Field extends ExtraField> = Shape[Field] extends z.ZodCatch<infer Inner> ? Inner : Shape[Field];

const unwrapped = <Field extends ExtraField>(field: Field) => {
  const one = teePhotoReadingSchema.shape[field];
  return (one instanceof z.ZodCatch ? one.unwrap() : one) as unknown as Asked<Field>;
};

/** The answer the extras request is held to (D-87): `EXTRA_READING_FIELDS` as the reading has them, without their defaults. */
export const extrasAskSchema = z.object(Object.fromEntries(EXTRA_READING_FIELDS.map((field) => [field, unwrapped(field)])) as { [Field in ExtraField]: Asked<Field> });
