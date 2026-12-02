/** Shared workspace shell types (menu bar, tool strip), used by the tee and dress studios. */

export type MenuItem = {
  label: string;
  shortcut?: string;
  disabled?: boolean;
  checked?: boolean;
  separatorBefore?: boolean;
  onSelect?: () => void;
};

export type MenuSpec = { label: string; items: MenuItem[] };
