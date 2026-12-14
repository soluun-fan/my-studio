import type { ChartMeasurements } from "@/types/dress";
import type { AssembleResult, DressDesign } from "@/types/dressPattern";
import type { Dictionary, Locale } from "@/types/i18n";
import { assembleDress } from "@/lib/dress/assemble/assembleDress";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { layoutPieces } from "../_features/layoutPieces";
import { patternStats } from "../_features/patternStats";
import { patternWorkspacePieces } from "../_features/patternWorkspacePieces";
import DressWorkspace from "./DressWorkspace";
import type { ModeOption } from "./ModeSwitch";
import PatternChecksPanel from "./PatternChecksPanel";
import PatternSvg from "./PatternSvg";
import UnsupportedNotice from "./UnsupportedNotice";
import VerifyNote from "./VerifyNote";
import { getProfileLabel } from "../_features/getProfileLabel";

type PatternWorkspaceProps = {
  design: DressDesign;
  result?: AssembleResult;
  measurementsCm: ChartMeasurements;
  text: Dictionary["dress"];
  locale: Locale;
  modes: ModeOption[];
  designPanel: React.ReactNode;
  flat: React.ReactNode;
};

/** Pattern mode: the assembled dress (all pieces with allowances), its seam data and SPEC §8 checks. */
export default function PatternWorkspace({ design, measurementsCm, text, result: suppliedResult, ...shell }: PatternWorkspaceProps) {
  const result = suppliedResult ?? assembleDress(design, measurementsCmToMm(measurementsCm));
  const profileLabel = getProfileLabel(measurementsCm, text.pattern.label);
  const common = { ...shell, text, currentMode: "pattern", sheetTitle: text.workspace.windows.pattern, layers: ["colour", "cut", "seam", "grain", "labels"] as const };

  if (result.status !== "ok") {
    return (
      <DressWorkspace
        {...common}
        profileLabel={profileLabel}
        layers={[...common.layers]}
        sheet={<UnsupportedNotice title={text.pattern.unsupportedTitle} reasons={result.reasons} />}
        sheetSize={{ width_mm: 200, height_mm: 120 }}
        pieces={[]}
        status={null}
        validation={<p className="text-[12px] text-ink-3">{text.workspace.unsupported}</p>}
      />
    );
  }

  const layout = layoutPieces(result.pattern.pieces);
  const stats = patternStats(result.pattern.pieces.length, result.checks);
  return (
    <DressWorkspace
      {...common}
      profileLabel={profileLabel}
      layers={[...common.layers]}
      sheet={<PatternSvg pattern={result.pattern} text={{ ...text, pattern: { ...text.pattern, label: { ...text.pattern.label, size: profileLabel } } }} altPieceNames={getDictionary(shell.locale === "mn" ? "en" : "mn").dress.pattern.pieces} />}
      sheetSize={{ width_mm: layout.width, height_mm: layout.height }}
      pieces={patternWorkspacePieces(result.pattern, layout.placed, result.checks, text)}
      status={stats}
      validation={
        <div className="flex flex-col gap-3">
          <PatternChecksPanel checks={result.checks} text={text.checks} pieceNames={text.pattern.pieces} />
          <VerifyNote text={text.verify} />
        </div>
      }
    />
  );
}
