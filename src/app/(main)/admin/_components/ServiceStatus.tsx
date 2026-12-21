import type { PhotoReader } from "@/types/ai";
import type { DatabaseKind } from "@/types/database";
import type { Dictionary } from "@/types/i18n";

type ReaderName = PhotoReader["name"];
type ServiceStatusProps = { readers: ReaderName[]; hasAccounts: boolean; database: DatabaseKind; text: Dictionary["admin"]["services"] };

const KEYED_READERS: ReaderName[] = ["claude", "gemini", "groq"];

/** Which outside services this server has keys for. Only names and on/off: never a key. Ollama needs none. */
export default function ServiceStatus({ readers, hasAccounts, database, text }: ServiceStatusProps) {
  const rows = [
    { label: text.accounts, isOn: hasAccounts, state: hasAccounts ? text.on : text.noKey },
    { label: text.database, isOn: database !== "none", state: text.databaseStates[database] },
    ...KEYED_READERS.map((name) => {
      const isOn = readers.includes(name);
      return { label: `${text.photoReaders} · ${text.readerNames[name]}`, isOn, state: isOn ? text.on : text.noKey };
    }),
    { label: `${text.photoReaders} · ${text.readerNames.ollama}`, isOn: true, state: text.local },
  ];
  return (
    <section className="rounded-lg border border-line bg-surface">
      <h2 className="border-b border-line px-4 py-3 text-[14px] font-semibold">{text.title}</h2>
      <ul>
        {rows.map((row) => (
          <li key={row.label} className="flex items-center justify-between gap-3 border-t border-line px-4 py-2 text-[13px] first:border-t-0">
            <span>{row.label}</span>
            <span className={`flex items-center gap-1.5 ${row.isOn ? "text-ok" : "text-ink-3"}`}>
              <span aria-hidden className={`size-2 rounded-full ${row.isOn ? "bg-ok" : "bg-ink-3"}`} />
              {row.state}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
