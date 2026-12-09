"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useEffectEvent, useRef } from "react";
import { Vector3 } from "three";
import { TURNTABLE } from "@/lib/constants";

type OrbitTarget = { target: Vector3; update: () => void };
type TurntableProps = { controls: React.RefObject<OrbitTarget | null>; onDone: (video: Blob | null, type: string) => void };

/** The first video format this browser can record (WebM in Chrome and Firefox, MP4 in Safari). */
const formatOf = () => ["video/webm;codecs=vp9", "video/webm", "video/mp4"].find((type) => MediaRecorder.isTypeSupported(type)) ?? "";

/**
 * Films the garment going once round: the camera circles the orbit centre at its height and distance while the canvas is recorded,
 * then goes back to where it was. Mounted for one film only.
 */
export default function Turntable({ controls, onDone }: TurntableProps) {
  const canvas = useThree((state) => state.gl.domElement);
  const camera = useThree((state) => state.camera);
  const turn = useRef<{ start: number; from: Vector3; recorder: MediaRecorder | null } | null>(null);
  // Filming starts once, whatever the page draws meanwhile.
  const done = useEffectEvent(onDone);
  useEffect(() => {
    const type = formatOf();
    if (!type || !controls.current) { done(null, type); return; }
    const recorder = new MediaRecorder(canvas.captureStream(TURNTABLE.fps), { mimeType: type, videoBitsPerSecond: TURNTABLE.bitsPerSecond });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => chunks.push(event.data);
    let isWanted = true;
    recorder.onstop = () => { if (isWanted) done(new Blob(chunks, { type }), type); };
    turn.current = { start: performance.now(), from: camera.position.clone().sub(controls.current.target), recorder };
    recorder.start();
    // Taken away before the turn is done (or set up twice while developing): that film is dropped.
    return () => { isWanted = false; if (recorder.state === "recording") recorder.stop(); };
  }, [canvas, camera, controls]);
  useFrame(() => {
    const now = turn.current;
    if (!now?.recorder || !controls.current) return;
    const share = Math.min(1, (performance.now() - now.start) / (TURNTABLE.seconds * 1000));
    camera.position.copy(now.from).applyAxisAngle(new Vector3(0, 1, 0), share * 2 * Math.PI).add(controls.current.target);
    camera.lookAt(controls.current.target);
    controls.current.update();
    if (share < 1) return;
    now.recorder.stop();
    now.recorder = null;
  });
  return null;
}
