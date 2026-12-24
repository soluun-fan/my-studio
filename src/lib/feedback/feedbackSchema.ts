import { z } from "zod";
import { FEEDBACK_LIMITS } from "./feedbackLimits";

/** What the feedback form may send: a message, and an email or phone number if the person wants an answer. */
export const feedbackSchema = z.object({
  message: z.string().trim().min(1).max(FEEDBACK_LIMITS.message),
  contact: z.string().trim().max(FEEDBACK_LIMITS.contact).optional(),
});
