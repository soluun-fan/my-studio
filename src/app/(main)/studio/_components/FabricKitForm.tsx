import { useId, useState } from "react";
import { customFabricSchema } from "@/lib/cloth/customFabricSchema";
import { fabricFromTests } from "@/lib/cloth/fabricFromTests";
import { FABRIC_IDS } from "@/lib/cloth/fabricIds";
import { tunedFabric } from "@/lib/cloth/tunedFabric";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricId, FabricPhysics } from "@/types/fabric";
import type { CustomFabric } from "@/types/fabricKit";
import { fabricTestsOf, type FabricTestKey } from "../_features/fabricTestsOf";
import FabricTestField from "./FabricTestField";

type FabricKitFormProps = { id: CustomFabric["id"]; initialBase: FabricId; onSave: (fabric: CustomFabric) => void; onCancel: () => void };

const TESTS: FabricTestKey[] = ["gsm", "bendingWarpCm", "bendingWeftCm", "extensionWarpPct", "extensionWeftPct", "biasExtensionPct"];
const SHOWN: (keyof FabricPhysics)[] = ["gsm", "bendingLengthCm", "warpStiffness", "weftStiffness", "shearStiffness"];

/**
 * Makes a fabric from test results (plan F6, the Fabric Kit idea): a name, the library fabric it starts from, and what was
 * measured; underneath, the values the simulation will use, with those brought within its range marked. `id` is the new
 * fabric's (the caller numbers them); `onSave` receives it checked by `customFabricSchema`.
 */
export default function FabricKitForm({ id, initialBase, onSave, onCancel }: FabricKitFormProps) {
  const t = useDictionary();
  const k = t.fabricKit;
  const formId = useId();
  const [name, setName] = useState("");
  const [base, setBase] = useState<FabricId>(initialBase);
  const [typed, setTyped] = useState<Partial<Record<FabricTestKey, string>>>({});
  const { tests, invalid } = fabricTestsOf(typed);
  const { tuning, clamped } = fabricFromTests(tests);
  const result = tunedFabric(base, tuning);
  const checked = customFabricSchema.safeParse({ id, name, base, tests });
  const canSave = invalid.length === 0 && checked.success;

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (canSave) onSave(checked.data);
  };

  return (
    <form onSubmit={save} className="space-y-3" aria-labelledby={`${formId}-title`}>
      <p id={`${formId}-title`} className="text-[11px] font-semibold tracking-[0.08em] text-ink-2 uppercase">{k.title}</p>
      <label className="block space-y-1 text-[12px] text-ink-2">
        <span>{k.name}</span>
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder={k.namePlaceholder} maxLength={60}
          className="w-full rounded-md border border-line-strong bg-surface-2 px-2 py-1 text-[13px] text-ink" />
      </label>
      <label className="block space-y-1 text-[12px] text-ink-2">
        <span>{k.base}</span>
        <select value={base} onChange={(event) => setBase(event.target.value as FabricId)}
          className="w-full rounded-md border border-line-strong bg-surface-2 px-2 py-1 text-[13px] text-ink">
          {FABRIC_IDS.map((fabric) => <option key={fabric} value={fabric}>{t.studio.material.names[fabric]}</option>)}
        </select>
        <span className="block text-[11px] text-ink-3">{k.baseHint}</span>
      </label>
      <p className="text-[11px] text-ink-3">{k.optional}</p>
      {TESTS.map((key) => (
        <FabricTestField key={key} label={k.tests[key]} howTo={k.howTo[key]} value={typed[key] ?? ""} isInvalid={invalid.includes(key)}
          onChange={(value) => setTyped((current) => ({ ...current, [key]: value }))} />
      ))}
      {invalid.length > 0 && <p role="alert" className="text-[12px] text-[var(--bad)]">{k.invalid}</p>}
      <div className="space-y-1 rounded-md bg-surface-3 p-2 text-[12px]">
        <p className="text-ink-2">{k.result}</p>
        {SHOWN.map((key) => (
          <p key={key} className="flex justify-between gap-2">
            <span className="text-ink-2">{t.properties.names[key]}</span>
            <span className={`tabular-nums ${clamped.includes(key) ? "text-[var(--warn)]" : key in tuning ? "font-semibold text-accent-strong" : "text-ink"}`}
              title={clamped.includes(key) ? k.clamped : undefined}>{Number(result[key].toPrecision(3))}</span>
          </p>
        ))}
        {clamped.length > 0 && <p className="text-[11px] text-[var(--warn)]">{k.clamped}</p>}
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-md px-3 py-1 text-[12px] text-ink-2 hover:bg-surface-3">{k.cancel}</button>
        <button type="submit" disabled={!canSave} className="rounded-md bg-accent px-3 py-1 text-[12px] font-semibold text-accent-ink disabled:opacity-40">{k.save}</button>
      </div>
    </form>
  );
}
