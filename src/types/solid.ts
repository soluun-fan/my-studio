/**
 * A solidified piece (plan D2, CLO's Solidify): its points keep the shape they had when it was made solid, turned and moved as
 * one body. `rest`: each point's place (m, x y z) from the shape's centre of mass; `mass`: each point's share of it;
 * `rotation`: the turn found last substep (quaternion x y z w), where the next search starts.
 */
export type SolidPiece = { particles: Uint32Array; rest: Float64Array; mass: Float64Array; rotation: Float64Array };
