import { describe, expect, it } from "vitest";
import { inAppBrowserOf } from "@/lib/auth/inAppBrowserOf";

// User agents of the failed sign-ups in Clerk's log (2026-12-24) and of ordinary browsers.
const INSTAGRAM_ANDROID =
  "Mozilla/5.0 (Linux; Android 14; SM-M236L Build/UP1A.231005.007; ) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/159.0.8154.111 Mobile Safari/537.36 Instagram 460.0.0.45.74 Android (34/14; 450dpi; 1080x2408; samsung; SM-M236L; m23xq; qcom; en_US; 1144793742; IABMV/1)";
const INSTAGRAM_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 26_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/23G71 Instagram 459.1.0.33.64 (iPhone18,2; iOS 26_6; en_US; en; scale=3.00; 1320x2868; IABMV/1; 1141424969) Safari/604.1";
const FACEBOOK_IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/480.0.0.0]";
const SAFARI = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1";
const CHROME_ANDROID = "Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36";

describe("in-app browsers", () => {
  it("finds Instagram and Facebook, with their system", () => {
    expect(inAppBrowserOf(INSTAGRAM_ANDROID)).toBe("android");
    expect(inAppBrowserOf(INSTAGRAM_IPHONE)).toBe("ios");
    expect(inAppBrowserOf(FACEBOOK_IPHONE)).toBe("ios");
  });

  it("leaves real browsers alone", () => {
    expect(inAppBrowserOf(SAFARI)).toBeNull();
    expect(inAppBrowserOf(CHROME_ANDROID)).toBeNull();
  });
});
