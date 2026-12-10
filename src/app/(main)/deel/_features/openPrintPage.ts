/** Opens generated print HTML in a new tab (it prints itself). Returns false when the browser blocked the tab. */
export function openPrintPage(html: string): boolean {
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const tab = window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return tab !== null;
}
