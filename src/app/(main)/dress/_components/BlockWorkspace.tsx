import { draftBodiceBlock } from "@/lib/dress/blocks/draftBodiceBlock";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import { validateBlock } from "@/lib/dress/validate/validateBlock";
import type { ChartMeasurements } from "@/types/dress";
import type { DressDesign } from "@/types/dressPattern";
import type { Dictionary, Locale } from "@/types/i18n";
import { blockSheetLayout } from "../_features/blockSheetLayout";
import { blockWorkspacePieces } from "../_features/blockWorkspacePieces";
import { getProfileLabel } from "../_features/getProfileLabel";
import { keyDraftSteps } from "../_features/keyDraftSteps";
import BlockSvg from "./BlockSvg";
import DraftStepsTable from "./DraftStepsTable";
import DressWorkspace from "./DressWorkspace";
import MeasurementList from "./MeasurementList";
import type { ModeOption } from "./ModeSwitch";
import ValidationPanel from "./ValidationPanel";
import VerifyNote from "./VerifyNote";

type BlockWorkspaceProps = {
  design: DressDesign;
  measurementsCm: ChartMeasurements;
  text: Dictionary["dress"];
  locale: Locale;
  modes: ModeOption[];
  designPanel: React.ReactNode;
  flat: React.ReactNode;
};

/** Block mode: the nett Aldrich bodice block with construction points, its checks and the drafting reference. */
export default function BlockWorkspace({ design, measurementsCm, text, ...shell }: BlockWorkspaceProps) {
  const profileLabel = getProfileLabel(measurementsCm, text.pattern.label);
  const block = draftBodiceBlock(design.fit, measurementsCmToMm(measurementsCm));
  const layout = blockSheetLayout(block);
  const validation = validateBlock(block);
  const passed = validation.filter((result) => result.passed).length;

  return (
    <DressWorkspace
      {...shell}
      text={text}
      profileLabel={profileLabel}
      currentMode="block"
      sheetTitle={`${text.workspace.windows.block} · ${text.sheet.blocks[block.blockId].title}`}
      layers={["colour", "cut", "grain", "labels", "guides", "points"]}
      sheet={<BlockSvg block={block} text={text.sheet} />}
      sheetSize={{ width_mm: layout.width_mm, height_mm: layout.height_mm }}
      pieces={blockWorkspacePieces(block, layout.origin, text.sheet)}
      status={{ checksPassed: passed, checksTotal: validation.length, warnings: 0, seamsMatched: 0, seamsTotal: 0 }}
      validation={<ValidationPanel results={validation} text={text.validation} pieceNames={text.sheet.pieces} />}
      reference={
        <div className="flex flex-col gap-4">
          <p className="text-[11px] text-ink-3">{text.sheet.blocks[block.blockId].source}</p>
          <VerifyNote text={text.verify} />
          <DraftStepsTable steps={keyDraftSteps(block)} text={text.steps} />
          <MeasurementList measurementsCm={measurementsCm} text={text.measurements} />
        </div>
      }
    />
  );
}
