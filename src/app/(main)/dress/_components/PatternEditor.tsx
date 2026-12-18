"use client";

import { useEffect, useMemo, useRef } from "react";
import { assembleDress } from "@/lib/dress/assemble/assembleDress";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import { reportActivity } from "@/lib/activity/reportActivity";
import { downloadFile } from "@/lib/projects/downloadFile";
import type { Dictionary, Locale } from "@/types/i18n";
import type { PatternProject } from "@/types/project";
import { useProjectHistory } from "../_features/useProjectHistory";
import { useProjectFiles } from "../_features/useProjectFiles";
import { exportPatternSvg } from "../_features/exportPatternSvg";
import { buildPatternPrint } from "../_features/buildPatternPrint";
import { layoutPieces } from "../_features/layoutPieces";
import { TriangleAlert } from "lucide-react";
import BlockWorkspace from "./BlockWorkspace";
import PatternWorkspace from "./PatternWorkspace";
import EditorHeader from "./EditorHeader";
import EditorSidebar from "./EditorSidebar";

export default function PatternEditor({ initial, text, locale, resume, savedName }: { initial: PatternProject; text: Dictionary; locale: Locale; resume: boolean; savedName?: string }) {
  const h = useProjectHistory(initial);
  const files = useProjectFiles(h.project, h.commit, text.workbench);
  const resumed = useRef(false);
  useEffect(() => { if ((resume || savedName) && !resumed.current) { resumed.current = true; files.resume(savedName); } }, [resume, savedName, files]);
  const { project } = h;
  const result = useMemo(() => assembleDress(project.design, measurementsCmToMm(project.measurements)), [project.design, project.measurements]);
  const canExport = project.view === "pattern" && result.status === "ok" && result.checks.every((c) => c.passed || c.severity !== "error");
  const exportSvg = () => {
    if (!canExport || result.status !== "ok") return;
    downloadFile(exportPatternSvg(result.pattern, text.dress, project.name, text.workbench.draftNote), "uran-pattern.svg", "image/svg+xml");
    reportActivity("pattern_download").catch(() => undefined);
  };
  const print = () => {
    if (!canExport || result.status !== "ok") return;
    const popup = window.open("", "_blank");
    if (!popup) { files.setMessage(text.workbench.popupBlocked); return; }
    popup.opener = null;
    const layout = layoutPieces(result.pattern.pieces);
    popup.document.write(buildPatternPrint(exportPatternSvg(result.pattern, text.dress, project.name), layout.width, layout.height, project.name, `${text.workbench.printHelp} ${text.workbench.draftNote}`));
    popup.document.close();
    popup.focus();
    reportActivity("pattern_download").catch(() => undefined);
    setTimeout(() => popup.print(), 300);
  };
  const shell = { design: project.design, measurementsCm: project.measurements, text: text.dress, locale, modes: [],
    designPanel: <EditorSidebar project={project} onChange={h.commit} text={text} />, flat: null };
  return <div className="uran light flex h-dvh min-h-0 flex-col overflow-hidden bg-app font-sans text-ink">
    <EditorHeader {...h} onChange={h.commit} {...files} text={text.workbench} signIn={text.account.signIn} locale={locale} canExport={canExport} exportSvg={exportSvg} print={print} />
    {files.message && <p role="status" className="border-b border-line bg-accent-soft px-5 py-2 text-sm text-ink">{files.message}</p>}
    <p role="note" className="flex shrink-0 items-center gap-2 border-b border-warn/30 bg-warn/10 px-4 py-2 text-xs text-ink-2">
      <TriangleAlert className="size-4 shrink-0 text-warn" aria-hidden />
      {text.workbench.draftNote}
    </p>
    <div className="min-h-0 flex-1">{project.view === "block" ? <BlockWorkspace {...shell} /> : <PatternWorkspace {...shell} result={result} />}</div>
  </div>;
}
