import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { AudienceReport } from "@/types/analytics";
import type { Dictionary } from "@/types/i18n";
import AdminCard from "./AdminCard";
import BarList from "./BarList";

type AudienceChartsProps = { audience: AudienceReport; text: Dictionary["analytics"]["audience"]; questions: Dictionary["onboarding"] };

/** What members answered when they first signed in: who they are and where they heard of Uran, as shares of those who answered. */
export default function AudienceCharts({ audience, text, questions }: AudienceChartsProps) {
  const { answered, roles, sources, words } = audience;
  return (
    <AdminCard title={text.title} note={fillTemplate(text.note, { answered })}>
      {answered === 0 ? (
        <p className="px-4 py-6 text-[13px] text-ink-2">{text.empty}</p>
      ) : (
        <div className="grid gap-8 p-4 md:grid-cols-2">
          <div>
            <h4 className="mb-3 text-[13px] font-semibold text-ink-2">{text.rolesTitle}</h4>
            <BarList total={answered} bars={roles.map(({ choice, people }) => ({ key: choice, label: questions.roles[choice], people }))} />
          </div>
          <div>
            <h4 className="mb-3 text-[13px] font-semibold text-ink-2">{text.sourcesTitle}</h4>
            <BarList total={answered} bars={sources.map(({ choice, people }) => ({ key: choice, label: questions.sources[choice], people }))} />
          </div>
          {words.length > 0 && (
            <div className="md:col-span-2">
              <h4 className="mb-2 text-[13px] font-semibold text-ink-2">{text.wordsTitle}</h4>
              <ul className="flex flex-wrap gap-2 text-[12px]">
                {words.map((word, index) => (
                  <li key={index} className="max-w-full rounded border border-line px-2 py-1 break-words">
                    <span className="text-ink-3">{word.question === "role" ? text.rolesTitle : text.sourcesTitle}:</span> {word.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </AdminCard>
  );
}
