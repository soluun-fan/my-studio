# J5: a faster live cloth (research, 2026-12-16)

The question: what is the fastest practical route for the browser's live cloth? The cloth is XPBD with 5–15k particles,
solving stretch, bend, self-contact by spatial hash, and body contact against capsules and an SDF, in TypeScript in a Web Worker.
Claims were checked on the linked pages on 2026-12-16. Speed-ups marked "estimate" are judgement, not measurements.

## Ranked by speed-up per effort

1. **Tighten the plain JS loop (low effort; estimate 1.5–3× if the code now allocates or uses arrays of objects).**
   - Keep positions, previous positions and inverse masses as flat `Float32Array`s, and constraints as index/rest-length arrays.
   - Allocate nothing per substep.
   - Build the spatial hash as a counting sort into preallocated arrays.
   - Order constraints by graph colour.
   - Run "small steps": many substeps of one iteration each. Macklin et al., *Small Steps in Physics Simulation* (SCA 2019)
     found this beats one step of n iterations, with lower error and less artificial damping. With small steps, Jacobi and
     Gauss-Seidel become competitive (Müller et al., PBD bodies), which keeps a later GPU port open.
2. **Single-thread WASM SIMD for the stretch, bend and contact kernels (medium effort; 1.3–2×).**
   - Needs no COOP/COEP headers: SIMD doesn't use SharedArrayBuffer.
   - Supported from Chrome 91, Firefox 89 and Safari 16.4. Relaxed SIMD is not in Safari.
   - Measured gains over good typed-array JS:
     - About 1.3×: dev.to, 125k particles.
     - About 1.5×: arXiv 2608.23609.
     - V8's 2.6× compares SIMD against WASM without SIMD, not against JS.
3. **Threads: WASM threads, or several workers sharing one SharedArrayBuffer, with graph colouring (high cost).**
   - Needs cross-origin isolation (`COOP: same-origin`, `COEP: require-corp`), which would be scoped to `/studio` in
     `next.config.ts` `headers()`.
   - Under it, cross-origin images, scripts and CSS without CORP/CORS headers break, and so do iframes and popup sign-in or
     payment flows. Clerk was not confirmed safe.
   - `COEP: credentialless` is softer but not in Safari or iOS.
4. **WebGPU compute (highest ceiling, highest effort).**
   - Self-collision must become a GPU hash: prefix sum plus sort. Constraints run as coloured Gauss-Seidel (one dispatch per
     colour) or Jacobi with over-relaxation (Vivace, Fratarcangeli et al., SIGGRAPH 2016).
   - Estimate: at 5–15k particles, dispatch overhead (colours × substeps) eats much of the gain. Large wins start around
     50k particles.

**Fallback:** keep today's TS worker as the reference solver. In the worker, check `navigator.gpu` and `requestAdapter()`, and fall
back to JS or WASM SIMD without them. All paths share the colouring and the one-iteration small-step schedule, so results stay
comparable.

## WebGPU support (caniuse, MDN BCD, Nov 2026)

| Browser | WebGPU | In a worker |
|---|---|---|
| Chrome / Edge desktop | 113 (Win/Mac/ChromeOS); Linux from 144 (Intel Gen12+ only) | yes |
| Chrome Android | 121, Android 12+, Qualcomm / ARM GPUs | yes |
| Safari macOS / iOS / iPadOS | 26 (Sept 2025; desktop marked partial) | yes |
| Firefox | 141 Windows; 145+ macOS Apple silicon; not Linux, Intel Macs or Android | yes |

Global reach is about 88%.

## Open-source WebGPU cloth

| Repo | Method | Parallelism | Self-collision | Size / speed | Licence |
|---|---|---|---|---|---|
| github.com/jspdown/cloth | XPBD, small steps | coloured Gauss-Seidel | not mentioned | none given | MIT |
| github.com/erik2810/webgpu-spring-mesh | small-step PBD (three.js TSL) | averaged Jacobi | no (floor only); CPU fallback | none measured | MIT |
| github.com/nakjun/Cloth-Simulation-WebGPU | mass-spring | compute shaders | cloth vs mesh (BVH), no self | 640k nodes at 60 fps (paper) | not stated |
| three.js `webgpu_compute_cloth` | verlet springs | per-spring then per-vertex | no; one sphere | 961 vertices | MIT |

None of them does GPU self-collision for XPBD. That part would come from papers such as PSCC (Tang et al.).

## Recommendation

Do (1) now. Add (2) for the hot kernels; it needs no header changes. Consider WebGPU only if the target passes about 30k
particles, keeping JS / WASM as the fallback. Avoid threads unless COOP/COEP on `/studio` is accepted and sign-in is tested under it.
