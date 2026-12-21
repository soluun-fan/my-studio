import type { StoppedPerson } from "@/types/analytics";
import type { Dictionary, Locale } from "@/types/i18n";
import { formatMoment } from "../_features/formatMoment";
import { outcomeOf } from "../_features/outcomeOf";
import AdminCard from "./AdminCard";

type StoppedTableProps = { people: StoppedPerson[]; text: Dictionary["analytics"]; locale: Locale };

/** The latest people who left without a pattern, under codes. On a narrow screen the table scrolls inside its card. */
export default function StoppedTable({ people, text, locale }: StoppedTableProps) {
  const t = text.people;
  const heads = [t.code, t.stage, t.uploaded, t.started, t.outcome, t.first, t.last];
  return (
    <AdminCard title={t.title} note={t.note}>
      {people.length === 0 ? (
        <p className="px-4 py-6 text-[13px] text-ink-2">{text.stops.empty}</p>
      ) : (
        <div className="max-h-[420px] overflow-auto">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead className="sticky top-0 bg-surface text-ink-3">
              <tr>{heads.map((head) => <th key={head} className="px-4 py-2 font-medium">{head}</th>)}</tr>
            </thead>
            <tbody>
              {people.map((person) => (
                <tr key={person.code} className="border-t border-line">
                  <td className="px-4 py-2 whitespace-nowrap"><span className="font-mono text-[12px]">{person.code}</span> <span className="text-ink-3">{person.isMember ? t.member : t.visitor}</span></td>
                  <td className="px-4 py-2">{text.stops.stages[person.stage]}</td>
                  <td className="px-4 py-2 text-ink-2">{person.hasUploaded ? t.yes : t.no}</td>
                  <td className="px-4 py-2 text-ink-2">{person.hasStarted ? t.yes : t.no}</td>
                  <td className={`px-4 py-2 ${person.stage === "failed" ? "text-bad" : "text-ink-2"}`}>{outcomeOf(person, t)}</td>
                  <td className="px-4 py-2 whitespace-nowrap tabular-nums text-ink-2">{formatMoment(person.firstAt, locale)}</td>
                  <td className="px-4 py-2 whitespace-nowrap tabular-nums text-ink-2">{formatMoment(person.lastAt, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminCard>
  );
}
