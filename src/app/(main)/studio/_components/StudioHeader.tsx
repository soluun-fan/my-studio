"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleHelp, Moon, PanelLeft, PanelRight, Sun } from "lucide-react";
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
import GuideToggle from "./GuideToggle";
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
  /** The window layout (A7): which windows show, the side panels. */
  layout: StudioLayout;
  onToggleTheme: () => void;
  onDownloadSvg: () => void;
  /** Left out when the garment has no tiled print: the print item is hidden. */
  onPrint?: () => void;
  /** Guided: the four steps replace the menus; pro mode: the full menu bar. */
  guide: StudioGuide;
};

/**
 * Tee studio top bar, without text menus (owner, 2026-12-18: File went to the Library's Projects tab, the tools to the
 * windows' toolbars, Settings to the right column): the 3D · Pattern · Both switch with the two side columns, then undo/redo,
 * save state, theme, the shortcut sheet (?), language and account. Every shortcut still works.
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

  const center = (
    <span className="flex items-center gap-1 max-md:hidden">
      <ToolButton label={t.showLibrary} variant="toggle" isActive={layout.showLibrary} onClick={layout.toggleLibrary}><PanelLeft className="size-4" aria-hidden /></ToolButton>
      <ViewModeToggle value={layout.viewMode} onChange={layout.setViewMode} />
      <ToolButton label={t.showProperties} variant="toggle" isActive={layout.showProperties} onClick={layout.toggleProperties}><PanelRight className="size-4" aria-hidden /></ToolButton>
    </span>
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
      {guide.isGuided && <span className="contents max-md:hidden"><ViewModeToggle value={layout.viewMode} onChange={layout.setViewMode} hasSplit={false} /></span>}
      <GuideToggle guide={guide} />
      <StudioMoreMenu viewMode={layout.viewMode} onViewMode={layout.setViewMode} isDark={props.isDark} onToggleTheme={props.onToggleTheme} onDownloadSvg={props.onDownloadSvg} onPrint={onPrint} />
      <LanguageSwitch locale={props.locale} />
      <AccountButton label={dictionary.account.signIn} className="flex h-7 items-center rounded-md border border-ink-2/60 px-2.5 text-[12px] font-semibold text-ink transition hover:border-ink hover:bg-surface-2" />
    </>
  );

  return (
    <>
      <MenuBar brand={brand} menus={[]} label={studio.a11y.menu} center={guide.isGuided ? <span className="contents max-md:hidden"><StepBar guide={guide} /></span> : center} right={right} />
      {guide.isGuided && <div className="flex justify-center border-b border-line bg-app px-2 py-1.5 md:hidden"><StepBar guide={guide} /></div>}
      {isSheetOpen && <ShortcutSheet states={states} onClose={() => setIsSheetOpen(false)} />}
    </>
  );
}
