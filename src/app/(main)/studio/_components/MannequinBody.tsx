import type { BufferGeometry } from "three";
import type { HandPart } from "../_features/mannequinHandParts";

type MannequinBodyProps = { legs: BufferGeometry[]; parts: HandPart[]; color: string };

/** The anatomical body's legs, head, pelvis floor and feet, in the same finish as its torso. */
export default function MannequinBody({ legs, parts, color }: MannequinBodyProps) {
  return (
    <group>
      {legs.map((leg, index) => (
        <mesh key={index} geometry={leg} castShadow receiveShadow>
          <meshStandardMaterial color={color} roughness={0.7} />
        </mesh>
      ))}
      {parts.map((part, index) => (
        <mesh key={index} position={part.position} quaternion={part.quaternion} scale={part.scale} castShadow receiveShadow>
          <sphereGeometry args={[1, 40, 28]} />
          <meshStandardMaterial color={color} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}
