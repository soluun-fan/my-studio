/** Bottom status bar of the workspace; children are short status items. */
export default function StatusBar({ children }: { children: React.ReactNode }) {
  return (
    <footer className="flex h-7 shrink-0 items-center gap-5 overflow-x-auto border-t border-line bg-app px-3 text-[11.5px] whitespace-nowrap text-ink-2 tabular-nums">
      {children}
    </footer>
  );
}
