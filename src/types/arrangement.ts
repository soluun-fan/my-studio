/** A side of the trunk and a height on it, where an arrangement point sits (CLO's arrangement points on the body's bounding volume). */
export type TrunkSide = "front" | "back" | "left" | "right";
export type TrunkLevel = "chest" | "waist" | "hip";
export type ArmSide = "outside" | "front" | "back";
export type ArmLevel = "upper" | "lower";

/**
 * A point round the avatar a piece can be placed on (C6). Ids, not positions: the point is found on the mannequin at drape time,
 * so a placement follows the avatar's size and pose. `left` / `right` are the body's own. No legs until there is a leg body part.
 */
export type ArrangementPointId =
  | `trunk.${TrunkSide}.${TrunkLevel}`
  | `neck.${"front" | "back"}`
  | `${"armLeft" | "armRight"}.${ArmSide}.${ArmLevel}`;

/**
 * A piece moved by hand in 3D (D9), on its arrangement point or, without one, where its garment lays it; applied last, in the
 * body part's own terms: `around` (radians round the body part, towards the body's left on the trunk), `up` (m), `out` (m away
 * from the body) and `spin` (degrees, the piece turned in its own plane about its middle).
 */
export type ArrangedPiece = { point?: ArrangementPointId; around?: number; up?: number; out?: number; spin?: number };

/** Piece key (`GarmentPiece.key`: `front`, `sleeveLeft`, a drawn piece's id or `<id>-pair`) → the point it was put on, maybe moved (D9). */
export type Arrangement = Record<string, ArrangementPointId | ArrangedPiece>;

/** The 3D window's arrangement points while shown (C6): where pieces sit, which cut pieces are selected, and placing one. */
export type ArrangeTool = {
  isOn: boolean;
  placed: Arrangement;
  /** Cut pieces (`GarmentPiece.key`) of the piece selected; none: a click on a point only says to select one. */
  selectedKeys: string[];
  place: (point: ArrangementPointId) => void;
};
