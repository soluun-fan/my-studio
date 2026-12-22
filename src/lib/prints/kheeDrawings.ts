import type { KheeDrawing, KheeId } from "@/types/prints";
import { alkhanDrawing } from "./alkhanDrawing";
import { khasDrawing } from "./khasDrawing";
import { olziiDrawing } from "./olziiDrawing";
import { orooltDrawing } from "./orooltDrawing";
import { roundelDrawing } from "./roundelDrawing";
import { tumenNaslanDrawing } from "./tumenNaslanDrawing";

/** Every хээ as drawn by our own construction (D-72), made once. */
export const KHEE_DRAWINGS: Record<KheeId, KheeDrawing> = {
  olzii: olziiDrawing(), khas: khasDrawing(), alkhan: alkhanDrawing(), oroolt: orooltDrawing(), tumenNaslan: tumenNaslanDrawing(), roundel: roundelDrawing(),
};
