import type { Dictionary } from "@/types/i18n";

type DraftStepsTableProps = {
  steps: { from: string; to: string; length_mm: number }[];
  text: Dictionary["dress"]["steps"];
};

export default function DraftStepsTable({ steps, text }: DraftStepsTableProps) {
  return (
    <section>
      <h3 className="text-[12px] font-semibold text-ink">{text.title}</h3>
      <p className="mb-2 text-[12px] text-ink-3">{text.lead}</p>
      <table className="w-full text-[12px] tabular-nums">
        <thead>
          <tr className="text-left text-[12px] text-ink-3">
            <th className="pb-1 font-semibold">{text.step}</th>
            <th className="pb-1 text-right font-semibold">{text.length}</th>
          </tr>
        </thead>
        <tbody>
          {steps.map((step) => (
            <tr key={`${step.from}-${step.to}`} className="border-t border-line">
              <td className="py-1">
                {step.from} → {step.to}
              </td>
              <td className="py-1 text-right">{step.length_mm.toFixed(1)} {text.unitMm}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
