import type { LiveRequest } from "@/types/live";
import { layOutGarment } from "./layOutGarment";
import { livePartsOf } from "./livePartsOf";
import { liveSpacing } from "./liveSpacing";
import { liveStagesOf } from "./liveStagesOf";
import { seamOfThreads } from "./seamOfThreads";
import { SewingRun } from "./SewingRun";
import { sewingSteps } from "./sewingSteps";

/** The live cloth's garment cut out and laid round its form: its sewing still to come, its parts, threads and assembly steps for the page. */
export function cutLiveGarment(request: Pick<LiveRequest, "spec" | "quality" | "construction">, form: Parameters<typeof layOutGarment>[1]) {
  const laid = layOutGarment(request.spec, form, liveSpacing(request.quality, request.spec), request.construction);
  const { design, cut, arranged } = laid;
  return { laid, sewing: new SewingRun(sewingSteps(laid)), loose: arranged, parts: livePartsOf(design, cut), threads: { ...cut.threads, seam: seamOfThreads(design, cut) }, stages: liveStagesOf(design, cut) };
}
