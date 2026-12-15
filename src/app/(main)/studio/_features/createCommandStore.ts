import type { CommandState, StudioCommand, StudioCommandId } from "@/types/studioCommands";

export type CommandStates = Partial<Record<StudioCommandId, CommandState>>;

/**
 * Where the studio's windows put their commands so the menu bar and the shortcut keys can reach them. What a command does is
 * replaced quietly on every render; only a change of state (available, on) tells the menus to draw again.
 */
export function createCommandStore() {
  const runs = new Map<StudioCommandId, () => void>();
  let states: CommandStates = {};
  const listeners = new Set<() => void>();
  const tell = () => listeners.forEach((listener) => listener());
  return {
    register(id: StudioCommandId, { run, ...state }: StudioCommand) {
      runs.set(id, run);
      const before = states[id];
      if (before?.isEnabled === state.isEnabled && before.isChecked === state.isChecked) return;
      states = { ...states, [id]: state };
      tell();
    },
    unregister(id: StudioCommandId) {
      runs.delete(id);
      if (!states[id]) return;
      const next = { ...states };
      delete next[id];
      states = next;
      tell();
    },
    /** Runs a command if it is there and available; says whether it ran. */
    run(id: StudioCommandId): boolean {
      const run = runs.get(id);
      if (!run || !states[id]?.isEnabled) return false;
      run();
      return true;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    states: () => states,
  };
}

export type CommandStore = ReturnType<typeof createCommandStore>;
