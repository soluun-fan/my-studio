import { z } from "zod";
import type { DecorationFrame } from "@/types/photoDecoration";

const share = z.number().finite().min(-1).max(2);
const point = z.object({ x: share, y: share });

/** The wearer's body in a photo as the studio's review keeps it (D-82), checked before a boxed decoration is found on it. */
export const decorationFrameSchema: z.ZodType<DecorationFrame> = z.object({
  aspect: z.number().min(0.05).max(20),
  joints: z.object({ shoulderL: point, shoulderR: point, elbowL: point, elbowR: point, wristL: point, wristR: point, hipL: point, hipR: point }),
  top: share.nullable(),
  hem: share.nullable(),
});
