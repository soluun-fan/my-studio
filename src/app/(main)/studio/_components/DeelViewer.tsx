"use client";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, Line, OrbitControls } from "@react-three/drei";
import { useCallback, useMemo } from "react";
import { Vector2, Vector3 } from "three";
import type { AdultDeelDraft, AdultDeelMeasurements } from "@/lib/deel/adultDeelTypes";
import type { Dictionary } from "@/types/i18n";
import MannequinStand from "./MannequinStand";

type Props = { measurements: AdultDeelMeasurements; pattern: AdultDeelDraft; text: Dictionary["deel"] };
function circumferenceRadius(cm: number) {
  return (cm / (2 * Math.PI)) * 0.01;
}
export default function DeelViewer({ measurements: m, pattern, text }: Props) {
  const length = m.garmentLength * 0.01;
  const chestRadius = circumferenceRadius(m.chest + 20);
  const collarHeight = 0.045;
  const sleeveLength = m.sleeveLength * 0.01;
  const sleeveRadius = circumferenceRadius(m.upperArm + 8);
  const cuffRadius = circumferenceRadius(m.wrist + 4);
  const sleeveRotation = Math.PI / 5.3;
  const shoulderX = chestRadius * 0.72;
  const shoulderY = length - 0.035;

  const profile = useMemo(() => {
    const bodyLength = m.garmentLength * 0.01;
    const armhole = Math.max(18, m.chest / 6 + 3) * 0.01;
    const waistLevel = Math.max(armhole * 100 + 8, Math.min(m.backLength, m.garmentLength - 24));
    const hipLevel = Math.min(waistLevel + 18, m.garmentLength - 12);
    const waistFromFloor = bodyLength - waistLevel * 0.01;
    const hipFromFloor = bodyLength - hipLevel * 0.01;
    const chestFromFloor = bodyLength - armhole;
    const standRadius = Math.max(m.shoulder / 2, m.neck / 8 + 4) * 0.01;
    const neck = circumferenceRadius(m.neck + 1);
    const chest = circumferenceRadius(m.chest + 20);
    const waist = circumferenceRadius(Math.max(m.waist + 20, m.chest + 12));
    const hip = circumferenceRadius(Math.max(m.hip + 20, m.waist + 20));
    const hem = circumferenceRadius(Math.max(m.chest + 40, m.hip + 32));
    return [
      new Vector2(0, 0.06),
      new Vector2(hem, 0.06),
      new Vector2(hem, bodyLength * 0.18),
      new Vector2(hip, hipFromFloor),
      new Vector2(waist, waistFromFloor),
      new Vector2(chest, chestFromFloor),
      new Vector2(standRadius, bodyLength - 0.035),
      new Vector2(neck, bodyLength),
      new Vector2(neck, bodyLength + collarHeight),
      new Vector2(0, bodyLength + collarHeight),
    ];
  }, [m]);
  const surfaceRadius = useCallback((y: number) => {
    let radius = chestRadius;
    for (let index = 1; index < profile.length; index += 1) {
      const lower = profile[index - 1];
      const upper = profile[index];
      if (y >= lower.y && y <= upper.y) {
        const range = upper.y - lower.y || 1;
        const ratio = (y - lower.y) / range;
        radius = lower.x + (upper.x - lower.x) * ratio;
        break;
      }
    }
    return radius;
  }, [chestRadius, profile]);
  const mapFrontPoint = useCallback((point: { x: number; y: number }, mirror: 1 | -1 = 1, offset = 0) => {
    const y = length - point.y * 0.01;
    const radius = surfaceRadius(y);
    const angle = (point.x + offset) * 0.01 * mirror / radius;
    return new Vector3(radius * Math.sin(angle), y, radius * Math.cos(angle) + 0.006);
  }, [length, surfaceRadius]);
  const frontPiece = pattern.pieces.find((piece) => piece.id === "front");
  const closure2d = useMemo(() => {
    if (!frontPiece) return [];
    const center = frontPiece.points.findIndex((point) => point.x === -pattern.overlap && point.y === m.garmentLength);
    return center < 0 ? [] : [...frontPiece.points.slice(center), frontPiece.points[0]];
  }, [frontPiece, m.garmentLength, pattern.overlap]);
  const closure = useMemo(() => closure2d.map((point) => mapFrontPoint(point)), [closure2d, mapFrontPoint]);
  const trim = useMemo(
    () => closure2d.map((point) => mapFrontPoint(point, 1, 1)),
    [closure2d, mapFrontPoint],
  );
  const closureMirror = useMemo(
    () => closure2d.map((point) => mapFrontPoint(point, -1)),
    [closure2d, mapFrontPoint],
  );
  const trimMirror = useMemo(
    () => closure2d.map((point) => mapFrontPoint(point, -1, -1)),
    [closure2d, mapFrontPoint],
  );
  const buttons = useMemo(
    () => [0.8, 0.86, 0.92].map((share) => {
      const index = Math.min(closure.length - 1, Math.floor((closure.length - 1) * share));
      return closure[index]?.clone().setZ(closure[index].z + 0.005) ?? new Vector3();
    }),
    [closure],
  );

  return (
    <section aria-label={text.viewer.stageLabel} className="stage relative min-h-[60vh] min-w-0 flex-1 overflow-hidden rounded-2xl border border-line lg:min-h-0">
      <Canvas shadows="percentage" dpr={[1, 2]} camera={{ position: [0, length * 0.52, 3.4], fov: 29, near: 0.008, far: 20 }}>
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={0.8} position={[0.5, 2.6, 3]} scale={[3, 2, 1]} />
          <Lightformer form="rect" intensity={0.3} position={[-3, 1.6, 0.8]} scale={[2.5, 2, 1]} />
          <Lightformer form="rect" intensity={0.5} color="#ffe8d6" position={[3, 1.4, -1.5]} scale={[2.5, 2, 1]} />
          <Lightformer form="ring" intensity={0.3} position={[0, 3.5, -2.5]} scale={2} />
        </Environment>
        <hemisphereLight args={["#ffffff", "#1f2b25", 0.15]} />
        <directionalLight position={[2.2, 3.2, 2.2]} intensity={2.6} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0002} shadow-normalBias={0.012} shadow-radius={6} />
        <directionalLight position={[-2.4, 1.4, 2]} intensity={0.35} color="#e8eef8" />
        <directionalLight position={[-1.2, 2.8, -2.6]} intensity={1.1} color="#ffe2c8" />
        <mesh castShadow receiveShadow>
          <latheGeometry args={[profile, 96]} />
          <meshStandardMaterial color="#315d55" roughness={0.72} side={2} />
        </mesh>
        <Line points={closure} color="#d7b77d" lineWidth={2.4} />
        <Line points={trim} color="#dfc99f" lineWidth={1.5} />
        <Line points={closureMirror} color="#d7b77d" lineWidth={2.4} />
        <Line points={trimMirror} color="#dfc99f" lineWidth={1.5} />
        {buttons.map((point, index) => (
          <mesh key={index} position={point} castShadow>
            <sphereGeometry args={[0.009, 16, 12]} />
            <meshStandardMaterial color="#d7b77d" metalness={0.2} roughness={0.42} />
          </mesh>
        ))}
        {([-1, 1] as const).map((side) => (
          <group key={side} position={[side * (shoulderX + (sleeveLength / 2) * Math.sin(sleeveRotation)), shoulderY - (sleeveLength / 2) * Math.cos(sleeveRotation), 0]} rotation={[0, 0, side * sleeveRotation]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[sleeveRadius, cuffRadius, sleeveLength, 40, 16, true]} />
              <meshStandardMaterial color="#315d55" roughness={0.72} side={2} />
            </mesh>
            <mesh position={[0, -sleeveLength / 2 + 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[cuffRadius, 0.009, 10, 48]} />
              <meshStandardMaterial color="#dfc99f" roughness={0.62} />
            </mesh>
          </group>
        ))}
        <MannequinStand topY={0.06} />
        <ContactShadows position={[0, 0.001, 0]} opacity={0.6} scale={2.6} blur={2.4} far={1.8} />
        <OrbitControls makeDefault target={[0, length * 0.52, 0]} enablePan={false} minDistance={0.45} maxDistance={5.5} maxPolarAngle={Math.PI / 2 + 0.05} />
      </Canvas>
      <p className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-md border border-line bg-surface/85 px-3 py-1.5 text-center text-[13px] text-ink-2 backdrop-blur">{text.viewer.hint}</p>
    </section>
  );
}
