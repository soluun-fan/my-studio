/**
 * A tee's collar (photo plan E1) in place of the rib neckband, each over a two-strip button placket (D-49): a polo's folded rib
 * collar, a mandarin's stand (D-50), a shirt collar sewn on a stand (D-51), or a henley's rib band (D-52). A hood (D-58) is sewn
 * to the whole neckline instead, with no placket.
 */
export type Collar = "polo" | "mandarin" | "shirt" | "henley" | "hood";

/** How a collar's opening at centre front closes: absent, buttons on the two-strip placket (D-49); `zip`, a quarter zip (D-53). */
export type Closure = "zip";
