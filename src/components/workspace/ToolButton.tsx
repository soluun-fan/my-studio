type ToolButtonProps = {
  label: string;
  shortcut?: string;
  /** A short visible label, shown inside a wide enough `@container` (a window toolbar); the full label stays the accessible name. */
  text?: string;
  isActive?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  tooltipSide?: "bottom" | "right";
  /** "tool" fills the active button with the accent; "toggle" (display layers) only tints the icon. */
  variant?: "tool" | "toggle";
  children: React.ReactNode;
};

/** Square icon button with a tooltip that names the tool and its shortcut. */
export default function ToolButton(props: ToolButtonProps) {
  const { label, shortcut, isActive, disabled, onClick, tooltipSide = "bottom", variant = "tool", children } = props;
  const activeClass = variant === "tool" ? "bg-accent text-accent-ink" : "bg-surface-3 text-accent-strong";
  const idleClass = variant === "tool" ? "text-ink-2" : "text-ink-3";
  const tooltipPosition = tooltipSide === "bottom" ? "top-full left-1/2 mt-1.5 -translate-x-1/2" : "top-1/2 left-full ml-2 -translate-y-1/2";
  return (
    <button
      type="button"
      aria-label={label}
      title={shortcut ? `${label} (${shortcut})` : label}
      aria-pressed={isActive}
      disabled={disabled}
      onClick={onClick}
      className={`group relative flex h-8 ${props.text ? "gap-1.5 px-2" : "w-8"} shrink-0 items-center justify-center rounded transition ${
        isActive ? activeClass : `${idleClass} enabled:hover:bg-surface-3 enabled:hover:text-ink disabled:opacity-35`
      }`}
    >
      {children}
      {props.text && <span className="hidden whitespace-nowrap text-[11.5px] font-medium @[72rem]:inline">{props.text}</span>}
      <span
        role="tooltip"
        className={`pointer-events-none absolute z-50 hidden whitespace-nowrap rounded bg-surface-3 px-2 py-1 text-[11.5px] text-ink shadow-lg group-hover:block group-focus-visible:block ${tooltipPosition}`}
      >
        {label}
        {shortcut && <kbd className="ml-2 font-sans text-ink-3">{shortcut}</kbd>}
      </span>
    </button>
  );
}
