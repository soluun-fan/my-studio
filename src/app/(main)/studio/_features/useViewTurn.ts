"use client";

import { useFrame } from "@react-three/fiber";
import { useState } from "react";

/** Grips change sides at sixteenths of a turn, so they do not crawl along the cloth while the camera moves. */
const TURNS = 16;

/** Which way the garment is looked at from: the direction to the camera and the one to the picture's right, level with the floor. */
export function useViewTurn(): { toCamera: [number, number, number]; toRight: [number, number, number] } {
  const [turn, setTurn] = useState(0);
  useFrame(({ camera }) => {
    const { elements } = camera.matrixWorld;
    const next = (Math.round((Math.atan2(elements[8], elements[10]) / (2 * Math.PI)) * TURNS) + TURNS) % TURNS;
    if (next !== turn) setTurn(next);
  });
  const angle = (turn / TURNS) * 2 * Math.PI;
  return { toCamera: [Math.sin(angle), 0, Math.cos(angle)], toRight: [Math.cos(angle), 0, -Math.sin(angle)] };
}
