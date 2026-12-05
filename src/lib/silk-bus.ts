// Tiny shared state between the page transition and the persistent silk canvas.
// The canvas reads it every frame; nothing here triggers React renders.

export const silk = {
  /** performance.now() of the last surge, or -Infinity when idle */
  surgeAt: Number.NEGATIVE_INFINITY,
  /** pastel colour the silk eases toward; set per page */
  tint: "#d9d0f4",
}

/** One pastel per page. */
export const PAGE_TINTS: Record<string, string> = {
  "/": "#d9d0f4", // lavender
  "/work": "#c9ecd9", // mint
  "/about": "#f7d6c4", // peach
  "/contact": "#cbe1f6", // sky
}

export function tintFor(pathname: string) {
  return PAGE_TINTS[pathname] ?? PAGE_TINTS[`/${pathname.split("/")[1]}`] ?? PAGE_TINTS["/"]
}

/** Briefly speed up and fold the silk. Called on every page change. */
export function surgeSilk() {
  silk.surgeAt = performance.now()
}

export function setSilkTint(hex: string) {
  silk.tint = hex
}

const RISE = 0.28
const FALL = 1.1

/** 0 → 1 → 0 envelope for the surge, in seconds since it started. */
export function surgeEnvelope(now: number) {
  const t = (now - silk.surgeAt) / 1000
  if (t < 0 || t > RISE + FALL) return 0
  if (t < RISE) {
    const k = t / RISE
    return k * k * (3 - 2 * k)
  }
  const k = 1 - (t - RISE) / FALL
  return k * k * (3 - 2 * k)
}
