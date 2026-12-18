"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Moon, Printer, Sun } from "lucide-react";
import BrandLogo from "@/components/layout/BrandLogo";
import AccountButton from "@/components/auth/AccountButton";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import MenuBar from "@/components/workspace/MenuBar";
import ToolButton from "@/components/workspace/ToolButton";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StudioLayout } from "../_features/useWorkspaceLayout";
import type { Locale } from "@/types/i18n";
import type { MenuSpec } from "@/types/workspace";
import type { HistoryControls } from "../_features/editHistoryStep";
import { editMenu } from "../_features/editMenu";
import { fileMenu } from "../_features/fileMenu";
import { studioMenuSpecs } from "../_features/studioMenuSpecs";
import { useCommandStates } from "../_features/useCommandStates";
import { usePhotoImport } from "../_features/usePhotoImport";
import { useCommandStore } from "../_features/useCommandStore";
import { useRegisterCommands } from "../_features/useRegisterCommands";
import type { useProjectFile } from "../_features/useProjectFile";
import type { SaveStatus as Status } from "../_features/useDesignAutosave";
import PhotoImportNotice from "./PhotoImportNotice";
import ProjectNotice from "./ProjectNotice";
import ShortcutSheet from "./ShortcutSheet";
import SaveStatus from "./SaveStatus";
import StudioMoreMenu from "./StudioMoreMenu";
import StudioMenuRow from "./StudioMenuRow";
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
  /** The window layout (A7): which windows show, the side panels, full-screen 3D. */
  layout: StudioLayout;
  onToggleTheme: () => void;
  onDownloadSvg: () => void;
  onDownloadDxf: () => void;
  /** Left out when the garment has no tiled print: the print button and menu item are hidden. */
  onPrint?: () => void;
  /** Guided: the four steps replace the menus; pro mode: the full menu bar. */
  guide: StudioGuide;
};

/** Tee studio menu bar: Project / View / Export menus, the 3D · Pattern · Both switch, export buttons. */
export default function StudioHeader(props: StudioHeaderProps) {
  const router = useRouter();
  const dictionary = useDictionary(), studio = dictionary.studio;
  const t = studio.header;
  const m = studio.menus;
  const { onPrint, layout, guide } = props;
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const store = useCommandStore();
  const states = useCommandStates();
  const photo = usePhotoImport();
  useRegisterCommands({ "help.shortcuts": { run: () => setIsSheetOpen(true), isEnabled: true }, "export.dxf": { run: props.onDownloadDxf, isEnabled: true } });
  const exports = [{ label: m.exportSvg, onSelect: props.onDownloadSvg }, { label: m.exportDxf, onSelect: props.onDownloadDxf }, ...(onPrint ? [{ label: m.printPdf, onSelect: onPrint }] : [])];
  const links = [{ label: m.home, onSelect: () => router.push("/") }, { label: m.dressStudio, onSelect: () => router.push("/dress") }];
  const menus: MenuSpec[] = [
    fileMenu(props.project, dictionary.project, [...exports, ...links.map((link, k) => ({ ...link, separatorBefore: k === 0 }))], [{ label: dictionary.photo.studioImport.open, onSelect: photo.choose }]),
    editMenu(props.history, dictionary.history),
    {
      label: m.view,
      items: [
        { label: t.view3d, checked: layout.viewMode === "3d", onSelect: () => layout.setViewMode("3d") },
        { label: t.viewPattern, checked: layout.viewMode === "pattern", onSelect: () => layout.setViewMode("pattern") },
        { label: t.viewSplit, checked: layout.viewMode === "split", onSelect: () => layout.setViewMode("split") },
        { label: t.showLibrary, checked: layout.showLibrary, onSelect: layout.toggleLibrary, separatorBefore: true },
        { label: t.showProperties, checked: layout.showProperties, onSelect: layout.toggleProperties },
        { label: t.fullScreen3d, onSelect: () => { if (layout.viewMode === "pattern") layout.setViewMode("split"); layout.fullScreen3d(); }, separatorBefore: true },
        { label: t.resetLayout, onSelect: layout.reset },
      ],
    },
    ...studioMenuSpecs(states, (id) => store.run(id), dictionary.menus),
  ];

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
      <PhotoImportNotice state={photo.state} onCancel={photo.cancel} onOpenClosest={photo.openClosest} />
      <UndoRedoButtons history={props.history} />
      <SaveStatus status={props.saveStatus} />
      <span className="contents max-md:hidden">
        <ToolButton label={props.isDark ? t.light : t.dark} onClick={props.onToggleTheme}>
          {props.isDark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
        </ToolButton>
      </span>
      {guide.isGuided && <span className="contents max-md:hidden"><ViewModeToggle value={layout.viewMode} onChange={layout.setViewMode} hasSplit={false} /></span>}
      <GuideToggle guide={guide} />
      {onPrint && !guide.isGuided && (
        <button type="button" onClick={onPrint} aria-label={t.print} className="flex h-7 items-center max-md:hidden gap-1.5 rounded-md border border-line-strong px-3 text-[12px] font-semibold text-ink transition hover:bg-surface-2">
          <Printer className="size-3.5" aria-hidden />
          <span className="hidden 2xl:inline">{t.print}</span>
        </button>
      )}
      <StudioMoreMenu viewMode={layout.viewMode} onViewMode={layout.setViewMode} isDark={props.isDark} onToggleTheme={props.onToggleTheme} onDownloadSvg={props.onDownloadSvg} onPrint={onPrint} />
      <LanguageSwitch locale={props.locale} />
      <AccountButton label={dictionary.account.signIn} className="flex h-7 items-center rounded-md border border-ink-2/60 px-2.5 text-[12px] font-semibold text-ink transition hover:border-ink hover:bg-surface-2" />
    </>
  );

  return (
    <>
      <MenuBar brand={brand} menus={[]} label={studio.a11y.menu} right={right}
        center={guide.isGuided ? <span className="contents max-md:hidden"><StepBar guide={guide} /></span> : <span className="contents max-md:hidden"><ViewModeToggle value={layout.viewMode} onChange={layout.setViewMode} /></span>} />
      {!guide.isGuided && <StudioMenuRow menus={menus} onTrims={() => store.run("panel.trims")} />}
      {guide.isGuided && <div className="flex justify-center border-b border-line bg-app px-2 py-1.5 md:hidden"><StepBar guide={guide} /></div>}
      {isSheetOpen && <ShortcutSheet states={states} onClose={() => setIsSheetOpen(false)} />}
    </>
  );
}
