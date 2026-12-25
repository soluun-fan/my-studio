"use client";

import { chromeLinkOf } from "@/lib/auth/chromeLinkOf";
import { useCopyAddress } from "@/lib/auth/useCopyAddress";
import { useInAppBrowser } from "@/lib/auth/useInAppBrowser";
import type { Dictionary } from "@/types/i18n";

type InAppBrowserNoticeProps = { text: Dictionary["account"]["inAppBrowser"] };

/**
 * Above the sign-in and sign-up windows, only inside Instagram, Facebook or TikTok: Google refuses to sign in there, so the
 * visitor is told why and how to reach a real browser (a Chrome link on Android, the app's menu on iPhone, or the copied link).
 */
export default function InAppBrowserNotice({ text }: InAppBrowserNoticeProps) {
  const platform = useInAppBrowser();
  const { isCopied, fieldRef, copyAddress } = useCopyAddress();
  if (!platform) return null;
  const address = window.location.href;

  return (
    <section role="alert" className="w-full max-w-[25rem] rounded-xl border border-accent/60 bg-surface p-4 text-ink">
      <h2 className="text-[15px] font-semibold">{text.title}</h2>
      <p className="mt-1 text-[13px] text-ink-2">{text.text}</p>
      <p className="mt-2 text-[13px]">{platform === "android" ? text.androidSteps : text.iosSteps}</p>
      <input ref={fieldRef} readOnly value={address} aria-label={text.copyLink} onFocus={(event) => event.currentTarget.select()} className="mt-3 w-full rounded-md border border-ink-2/40 bg-surface-2 px-2 py-1.5 text-[12px] text-ink-2" />
      <div className="mt-3 flex flex-wrap gap-2">
        {platform === "android" && (
          <a href={chromeLinkOf(address)} className="flex h-9 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-ink">
            {text.openChrome}
          </a>
        )}
        <button type="button" onClick={copyAddress} className="flex h-9 items-center rounded-full border border-ink-2/60 px-4 text-[13px] font-semibold text-ink">
          {isCopied ? text.copied : text.copyLink}
        </button>
      </div>
    </section>
  );
}
