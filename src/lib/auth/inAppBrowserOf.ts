/** Apps whose built-in browser Google refuses to sign in from (`disallowed_useragent`), and Android's bare WebView (`; wv)`). */
const IN_APP = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Messenger|TikTok|musical_ly|BytedanceWebview|Snapchat|KAKAOTALK|Line\/|Twitter|; wv\)/i;

/**
 * Whether a page is open inside another app's browser (Instagram, Facebook, TikTok…), where Google's sign-in is blocked, and
 * on which system: Android can hand the page to Chrome with a link, iPhone only through the app's own menu. Null in a real browser.
 */
export function inAppBrowserOf(userAgent: string): "android" | "ios" | null {
  if (!IN_APP.test(userAgent)) return null;
  return /Android/i.test(userAgent) ? "android" : "ios";
}
