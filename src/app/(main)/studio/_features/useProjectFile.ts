"use client";

import { useCallback, useState } from "react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { FileHandle } from "@/types/fileAccess";
import type { Dictionary } from "@/types/i18n";
import type { EditPart } from "./editHistoryStep";
import type { StudioSnapshot } from "./editPartOf";
import { newProjectSnapshot } from "./newProjectSnapshot";
import { pickProjectFile } from "./pickProjectFile";
import { projectFileOf } from "./projectFileOf";
import type { ProjectFile } from "./projectFileSchema";
import { projectNameOf } from "./projectNameOf";
import { readProjectFile } from "./readProjectFile";
import { snapshotOfProject } from "./snapshotOfProject";
import { useProjectShortcuts } from "./useProjectShortcuts";
import { useRecentProjects } from "./useRecentProjects";
import { writeProjectFile } from "./writeProjectFile";

type History = { snapshot: StudioSnapshot; apply: (snapshot: StudioSnapshot, part: EditPart) => void };

/**
 * The studio's project file (CLO's File menu): New, Open, Save, Save As and the recent projects. Opening or starting a project
 * is one undoable step; a file that cannot be read leaves the studio as it was and says so in plain words (`notice`). Each starts
 * a design (`onDesign`, D-104): a new project not yet asked who it is for, an opened one already answered.
 */
export function useProjectFile(history: History, text: Dictionary["project"], onDesign: (isAnswered: boolean) => void = () => undefined) {
  const [project, setProject] = useState<{ name: string | null; handle: FileHandle | null }>({ name: null, handle: null });
  const [notice, setNotice] = useState<{ text: string; isError: boolean } | null>(null);
  const { recent, remember } = useRecentProjects();
  const name = project.name ?? text.untitled;
  const dismissNotice = useCallback(() => setNotice(null), []);
  const tell = (message: string, isError = false) => setNotice({ text: message, isError });

  const show = (opened: ProjectFile, handle: FileHandle | null) => {
    history.apply(snapshotOfProject(opened), "project");
    onDesign(true);
    setProject({ name: opened.name, handle });
    remember(opened);
    tell(fillTemplate(text.opened, { name: opened.name }));
  };
  const save = async (asNew: boolean) => {
    const file = projectFileOf(history.snapshot, name, new Date());
    try {
      const handle = await writeProjectFile(JSON.stringify(file, null, 2), name, asNew ? null : project.handle);
      if (handle === "cancelled") return;
      const savedName = handle ? projectNameOf(handle.name) : name;
      setProject({ name: savedName, handle });
      remember({ ...file, name: savedName });
      tell(fillTemplate(text.saved, { name: savedName }));
    } catch {
      tell(text.saveFailed, true);
    }
  };
  const open = async () => {
    try {
      const picked = await pickProjectFile();
      if (!picked) return;
      const read = readProjectFile(picked.text);
      if (!read.ok) return tell(read.error === "newer" ? text.newer : text.unreadable, true);
      show(read.project, picked.handle);
    } catch {
      tell(text.unreadable, true);
    }
  };
  const startNew = () => {
    history.apply(newProjectSnapshot(history.snapshot.mannequin), "project");
    onDesign(false);
    setProject({ name: null, handle: null });
    tell(text.started);
  };
  const commands = { startNew, open, save: () => save(false), saveAs: () => save(true) };
  useProjectShortcuts(commands);
  return {
    ...commands, name, recent, notice, dismissNotice,
    openRecent: (file: ProjectFile) => show(file, null),
  };
}
