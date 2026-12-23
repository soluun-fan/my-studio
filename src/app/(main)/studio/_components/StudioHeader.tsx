"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleHelp, Moon, Sun } from "lucide-react";
import BrandLogo from "@/components/layout/BrandLogo";
import AccountButton from "@/components/auth/AccountButton";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import MenuBar from "@/components/workspace/MenuBar";
import ToolButton from "@/components/workspace/ToolButton";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StudioLayout } from "../_features/useWorkspaceLayout";
import type { Locale } from "@/types/i18n";
import type { HistoryControls } from "../_features/editHistoryStep";
import { useCommandStates } from "../_features/useCommandStates";
import type { usePhotoImport } from "../_features/usePhotoImport";
import { useRegisterCommands } from "../_features/useRegisterCommands";
import type { useProjectFile } from "../_features/useProjectFile";
import type { SaveStatus as Status } from "../_features/useDesignAutosave";
import PhotoImportNotice from "./PhotoImportNotice";
import ProjectNotice from "./ProjectNotice";
import ShortcutSheet from "./ShortcutSheet";
import SaveStatus from "./SaveStatus";
import StudioMoreMenu from "./StudioMoreMenu";
import UndoRedoButtons from "./UndoRedoButtons";
import ViewModeToggle from "./ViewModeToggle";
import StepBar from "./StepBar";
import type { StudioGuide } from "../_features/useStudioStep";

type StudioHeaderProps = {
  title: string;
  locale: Locale;
  isDark: boolean;
  saveStatus: Status;
  history: HistoryControls;
  project: ReturnType<typeof useProjectFile>;
  /** A photo being opened (File's Open photo now sits on the Library's Projects tab): its notice shows here. */
  photo: ReturnType<typeof usePhotoImport>;
  /** The window layout: 3D, the pattern or both side by side. */
  layout: StudioLayout;
  onToggleTheme: () => void;
  onDownloadSvg: () => void;
  /** Left out when the garment has no tiled print: the print item is hidden. */
  onPrint?: () => void;
  /** The four steps, in the middle of the bar. */
  guide: StudioGuide;
};

/**
 * Studio top bar, without text menus (D-102, one mode): the four steps in the middle, then undo/redo, save state, theme, the
 * shortcut sheet (?), the 3D · Pattern · Both switch (Both from lg up; phones choose in ⋯), language and account. Every shortcut still works.
 */
export default function StudioHeader(props: StudioHeaderProps) {
  const dictionary = useDictionary(), studio = dictionary.studio;
  const t = studio.header;
  const { onPrint, layout, photo, guide } = props;
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const states = useCommandStates();
  useRegisterCommands({ "help.shortcuts": { run: () => setIsSheetOpen(true), isEnabled: true } });

  const brand = (
    <Link href="/" className="mr-1 flex shrink-0 items-center gap-1.5 rounded px-1.5 py-1 hover:bg-surface-2">
      <BrandLogo className="size-6" />
      <span className="sr-only text-[13px] font-semibold tracking-tight 2xl:not-sr-only">Uran</span>
      <span className="hidden truncate text-[12px] text-ink-3 2xl:inline">· {props.title}</span>
    </Link>
  );

  const right = (
    <>
      <ProjectNotice notice={props.project.notice} onDismiss={props.project.dismissNotice} />
      <PhotoImportNotice state={photo.state} onCancel={photo.cancel} onOpenClosest={photo.openClosest} onOpenVest={photo.openVest} />
      <UndoRedoButtons history={props.history} />
      <SaveStatus status={props.saveStatus} />
      <span className="contents max-md:hidden">
        <ToolButton label={props.isDark ? t.light : t.dark} onClick={props.onToggleTheme}>
          {props.isDark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
        </ToolButton>
      </span>
      <span className="contents max-md:hidden">
        <ToolButton label={dictionary.menus.commands["help.shortcuts"]} onClick={() => setIsSheetOpen(true)}><CircleHelp className="size-4" aria-hidden /></ToolButton>
      </span>
      <span className="contents max-md:hidden"><ViewModeToggle value={layout.viewMode} onChange={layout.setViewMode} /></span>
      <StudioMoreMenu viewMode={layout.viewMode} onViewMode={layout.setViewMode} isDark={props.isDark} onToggleTheme={props.onToggleTheme} onDownloadSvg={props.onDownloadSvg} onPrint={onPrint} />
      <LanguageSwitch locale={props.locale} />
      <AccountButton label={dictionary.account.signIn} className="flex h-7 items-center rounded-md border border-ink-2/60 px-2.5 text-[12px] font-semibold text-ink transition hover:border-ink hover:bg-surface-2" />
    </>
  );

  return (
    <>
      <MenuBar brand={brand} menus={[]} label={studio.a11y.menu} center={<span className="contents max-md:hidden"><StepBar guide={guide} /></span>} right={right} />
      <div className="flex justify-center border-b border-line bg-app px-2 py-1.5 md:hidden"><StepBar guide={guide} /></div>
      {isSheetOpen && <ShortcutSheet states={states} onClose={() => setIsSheetOpen(false)} />}
    </>
  );
}
