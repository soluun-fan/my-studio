/** "Оёж үзэх" (sew along): the deel shown being sewn one seam group at a time, played back from one finished drape. */

/** What a step does to the garment. Each kind of work happens in exactly one step; the steps may be put in any order. */
export type SewAction = "pieces" | "enger" | "sleeves" | "sides" | "collar" | "piping" | "finish";

export type SewCamera = { position: [number, number, number]; target: [number, number, number] };

export type SewAlongStep = {
  action: SewAction;
  /** How long the needle (or the step's own motion) takes, s. */
  seconds: number;
  camera: SewCamera;
  /** Part keys drawn bright; the rest are dimmed. Empty: all bright. */
  focus: string[];
};

/** A line the needle follows, as points of the draped parts ([part, vertex]), in sewing order. */
export type SewPath = [part: number, vertex: number][];

export type SewPartRig = {
  key: string;
  final: Float32Array;
  index: Uint32Array;
  uv: Float32Array;
  /** Signed distance (m, along z) the part stands open before the side seams close: + front, − back. */
  open: Float32Array;
  /** Where each point lies along the step's paths (0 first sewn, 1 last), for the actions that move this part. */
  zip: Partial<Record<SewAction, Float32Array>>;
  /** The outer front's энгэр: how much each point swings (0–1) and the z of the centre line it swings about. */
  flap?: { weight: Float32Array; axisZ: Float32Array };
  /**
   * A part that floats off until its step: how far, and which step brings it in. `isSetAside`: shown with the pieces on the
   * first step, then out of sight until its own step (where it would hang in front of the view).
   */
  float?: { by: [number, number, number]; action: SewAction; isSetAside?: boolean };
};

export type SewRig = {
  parts: SewPartRig[];
  /** The needle's paths for each action (several needles at once, e.g. both sides). */
  paths: Partial<Record<SewAction, SewPath[]>>;
  /** Where the knot buttons go. */
  buttons: [number, number, number][];
};

/** How far each action has got, 0–1 for each point (see `sewProgress`). */
export type SewState = { step: number; needle: number };
