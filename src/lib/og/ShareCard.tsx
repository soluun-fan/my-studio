type ShareCardProps = { width: number; height: number; title: string; sub: string; image: string };

/**
 * The share picture, drawn by next/og (Satori: inline styles, flex only): the home hero's render dimmed on black, the faint
 * huge "URAN" across it, then the mark, the headline and the free / no sign-up / A4 line. One design for every size
 * (1200 × 630 og:image, 1000 × 1500 Pinterest cover); type and spacing scale with the width.
 */
export default function ShareCard({ width, height, title, sub, image }: ShareCardProps) {
  const unit = width / 1200, isTall = height > width;
  return (
    <div style={{ width, height, display: "flex", position: "relative", background: "#000", color: "#fff", fontFamily: "Inter" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori draws plain <img>; next/image does not apply */}
      <img src={image} alt="" width={width} height={height} style={{ position: "absolute", top: 0, left: 0, width, height, objectFit: "cover" }} />
      {/* Satori ignores opacity on <img> and the `background` shorthand for gradients: dim with layers instead, as the hero does. */}
      <div style={{ position: "absolute", top: 0, left: 0, width, height, display: "flex", backgroundColor: "rgba(0,0,0,0.5)" }} />
      <div style={{ position: "absolute", top: 0, left: 0, width, height, display: "flex", backgroundImage: "linear-gradient(to top, #000 12%, rgba(0,0,0,0.8) 48%, rgba(0,0,0,0) 100%)" }} />
      <div
        style={{
          position: "absolute", left: 0, right: 0, top: isTall ? height * 0.22 : height * 0.12, display: "flex", justifyContent: "center",
          fontSize: width * 0.26, fontWeight: 600, letterSpacing: "-0.06em", lineHeight: 1, color: "rgba(255,255,255,0.16)",
        }}
      >
        URAN
      </div>
      <div style={{ position: "absolute", left: 72 * unit, right: 72 * unit, bottom: 64 * unit, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 * unit }}>
          <svg width={48 * unit} height={48 * unit} viewBox="0 0 32 32">
            <path d="M8.5 6.5V17.5a7.5 7.5 0 0 0 15 0V11" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" />
            <circle cx={23.5} cy={6.6} r={3.5} fill="#c9707c" />
          </svg>
          <span style={{ fontSize: 34 * unit, fontWeight: 600, letterSpacing: "0.12em" }}>URAN</span>
        </div>
        <div style={{ marginTop: 28 * unit, fontSize: (isTall ? 84 : 64) * unit, fontWeight: 600, lineHeight: 1.06, letterSpacing: "-0.035em", maxWidth: (isTall ? 1056 : 960) * unit }}>
          {title}
        </div>
        <div style={{ marginTop: 26 * unit, fontSize: (isTall ? 38 : 30) * unit, fontWeight: 400, color: "rgba(255,255,255,0.8)" }}>{sub}</div>
      </div>
    </div>
  );
}
