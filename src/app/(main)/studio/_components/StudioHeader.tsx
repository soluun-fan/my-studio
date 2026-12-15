"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Moon, Printer, Sun } from "lucide-react";
import BrandLogo from "@/components/layout/BrandLogo";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import MenuBar from "@/components/workspace/MenuBar";
import ToolButton from "@/components/workspace/ToolButton";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { ViewMode } from "@/types/garment3d";
import type { Locale } from "@/types/i18n";
import type { MenuSpec } from "@/types/workspace";
import type { HistoryControls } from "../_features/editHistoryStep";
import { editMenu } from "../_features/editMenu";
import { fileMenu } from "../_features/fileMenu";
import type { useProjectFile } from "../_features/useProjectFile";
import type { SaveStatus as Status } from "../_features/useDesignAutosave";
import ProjectNotice from "./ProjectNotice";
import SaveStatus from "./SaveStatus";
import UndoRedoButtons from "./UndoRedoButtons";
import ViewModeToggle from "./ViewModeToggle";

type StudioHeaderProps = {
  title: string;
  locale: Locale;
  isDark: boolean;
  saveStatus: Status;
  history: HistoryControls;
  project: ReturnType<typeof useProjectFile>;
  viewMode: ViewMode;
  onViewMode: (mode: ViewMode) => void;
  onToggleTheme: () => void;
  onDownloadSvg: () => void;
  /** Left out when the garment has no tiled print: the print button and menu item are hidden. */
  onPrint?: () => void;
};

/** Tee studio menu bar: Project / View / Export menus, the 3D · Pattern · Both switch, export buttons. */
export default function StudioHeader(props: StudioHeaderProps) {
  const router = useRouter();
  const dictionary = useDictionary(), studio = dictionary.studio;
  const t = studio.header;
  const m = studio.menus;
  const { onPrint } = props;
  const menus: MenuSpec[] = [
    fileMenu(props.project, dictionary.project, [{ label: m.home, onSelect: () => router.push("/") }, { label: m.dressStudio, onSelect: () => router.push("/dress") }]),
    editMenu(props.history, dictionary.history),
    {
      label: m.view,
      items: [
        { label: t.view3d, checked: props.viewMode === "3d", onSelect: () => props.onViewMode("3d") },
        { label: t.viewPattern, checked: props.viewMode === "pattern", onSelect: () => props.onViewMode("pattern") },
        { label: t.viewSplit, checked: props.viewMode === "split", onSelect: () => props.onViewMode("split") },
        { label: m.darkTheme, checked: props.isDark, separatorBefore: true, onSelect: props.onToggleTheme },
      ],
    },
    { label: m.export, items: [{ label: m.exportSvg, onSelect: props.onDownloadSvg }, ...(onPrint ? [{ label: m.printPdf, onSelect: onPrint }] : [])] },
  ];

  const brand = (
    <Link href="/" className="mr-2 flex min-w-0 items-center gap-1.5 rounded px-1.5 py-1 hover:bg-surface-2">
      <BrandLogo className="size-6" />
      <span className="sr-only text-[13px] font-semibold tracking-tight sm:not-sr-only">Uran</span>
      <span className="hidden truncate text-[12px] text-ink-3 xl:inline">· {props.title}</span>
    </Link>
  );

  const right = (
    <>
      <Link href="/studio?construction=ruffle" className="rounded-md border border-line px-2 py-1 text-[12px] text-ink hover:bg-surface-2">{studio.construction.title}</Link>
      <ProjectNotice notice={props.project.notice} onDismiss={props.project.dismissNotice} />
      <UndoRedoButtons history={props.history} />
      <SaveStatus status={props.saveStatus} />
      <ToolButton label={props.isDark ? t.light : t.dark} onClick={props.onToggleTheme}>
        {props.isDark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
      </ToolButton>
      <span className="hidden sm:flex">
        <ToolButton label={t.svg} onClick={props.onDownloadSvg}>
          <Download className="size-4" aria-hidden />
        </ToolButton>
      </span>
      {onPrint && (
        <button type="button" onClick={onPrint} aria-label={t.print} className="flex h-7 items-center gap-1.5 rounded-md bg-accent px-3 text-[12px] font-semibold text-accent-ink hover:brightness-110">
          <Printer className="size-3.5" aria-hidden />
          <span className="hidden sm:inline">{t.print}</span>
        </button>
      )}
      <LanguageSwitch locale={props.locale} />
    </>
  );

  return <MenuBar brand={brand} menus={menus} label={studio.a11y.menu} center={<ViewModeToggle value={props.viewMode} onChange={props.onViewMode} />} right={right} />;
}
