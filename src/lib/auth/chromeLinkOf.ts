/**
 * A link that hands the page to Chrome from an Android app's built-in browser (an `intent:` link); where Chrome is missing,
 * Android opens the page itself instead.
 */
export function chromeLinkOf(address: string): string {
  const url = new URL(address);
  const fallback = encodeURIComponent(address);
  return `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${fallback};end`;
}
