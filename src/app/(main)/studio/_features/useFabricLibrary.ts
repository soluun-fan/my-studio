"use client";
import { useCallback, useMemo, useState } from "react";
import { FABRIC_COLORS, DENIM_HEX } from "@/lib/constants";
import type { FabricDye, FabricId, FabricPhysics, FabricTuning } from "@/types/fabric";
import type { FabricLibrary, PieceFabrics, PieceLooks, StudioFabric } from "@/types/pieceFabric";
import type { PieceId } from "@/types/pattern";
/** Fabric 1 keeps the original colourways. Added fabrics are independent plain cloths. */
export function useFabricLibrary(material: FabricId, setMaterial: (id: FabricId) => void, dye: FabricDye) {
  const [additional, setAdditional] = useState<StudioFabric[]>([]);
  const [assignments, setAssignments] = useState<FabricLibrary["assignments"]>({});
  const [selected, setSelected] = useState("main");
  const [main, setMain] = useState<{ fabric: FabricId; tuning?: FabricTuning }>({ fabric: material });
  const tuning = main.fabric === material ? main.tuning : undefined;
  const chosen = additional.find((f) => f.id === selected);
  const current = chosen ?? { id: "main", fabric: material, tuning, hex: dye.hex };
  const update = (change: Partial<StudioFabric>) => setAdditional((all) => all.map((f) => f.id === selected ? { ...f, ...change } : f));
  const preset = (fabric: FabricId) => { if (chosen) update({ fabric, tuning: undefined }); else { setMaterial(fabric); setMain({ fabric }); } };
  const property = (key: keyof FabricPhysics, value: number) => {
    const next = { ...current.tuning, [key]: value };
    if (chosen) update({ tuning: next }); else setMain({ fabric: material, tuning: next });
  };
  const reset = () => { if (chosen) update({ tuning: undefined }); else setMain({ fabric: material }); };
  const add = (fabric: FabricId = material) => {
    if (additional.length >= 30) return;
    const id = crypto.randomUUID();
    setAdditional((all) => [...all, { id, fabric, hex: fabric === "denim" ? DENIM_HEX : FABRIC_COLORS[0].hex }]); setSelected(id);
  };
  const remove = (id: string) => {
    if (id === "main") return;
    setAdditional((all) => all.filter((f) => f.id !== id));
    setAssignments((all) => Object.fromEntries(Object.entries(all).filter(([, fabric]) => fabric !== id)));
    if (selected === id) setSelected("main");
  };
  const assign = (piece: PieceId, id: string) => setAssignments((all) => ({ ...all, [piece]: id }));
  const restore = useCallback((saved?: FabricLibrary) => {
    if (!saved) return;
    setMaterial(saved.main.fabric); setMain(saved.main); setAdditional(saved.additional); setAssignments(saved.assignments); setSelected("main");
  }, [setMaterial]);
  const saved = useMemo(() => ({ main: { fabric: material, tuning }, additional, assignments }), [material, tuning, additional, assignments]);
  const pieceFabrics = useMemo(() => {
    const entries = Object.entries(assignments).flatMap(([piece, id]) => {
      const found = additional.find((f) => f.id === id);
      return found ? [[piece, { fabric: found.fabric, tuning: found.tuning }]] : [];
    });
    return entries.length ? Object.fromEntries(entries) as PieceFabrics : undefined;
  }, [additional, assignments]);
  const pieceLooks = useMemo(() => Object.fromEntries(Object.entries(assignments).flatMap(([piece, id]) => {
    const found = additional.find((f) => f.id === id);
    return found ? [[piece, { fabric: found.fabric, dye: { hex: found.hex, print: "plain", printHex: found.hex } }]] : [];
  })) as PieceLooks, [additional, assignments]);
  return { additional, assignments, selected, select: setSelected, current, tuning, saved, restore, pieceFabrics, pieceLooks, preset, property, reset, add, remove, assign, color: (hex: string) => update({ hex }) };
}
