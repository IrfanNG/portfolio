import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

// Shared Open Graph layout (1200×630) for every page. Text is rendered by code;
// the AI-generated silk in assets/og/ is background only. See notes/OG-PLAN.md.

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = "image/png"

const INK = "#18181b" // zinc-900
const MUTED = "#52525b" // zinc-600
const ACCENT = "#EE4A1A"

export type OgVisual = "none" | "grid" | "watermark" | "pill"

type RenderOgOptions = {
  label: string
  title: string
  /** page silk tint, also the fallback when the background image is missing */
  tint: string
  /** background file name in assets/og/, e.g. "bg-work.jpg" */
  bg: string
  visual: OgVisual
  /** title font size; defaults to 88 */
  titleSize?: number
}

const asset = (...p: string[]) => readFile(join(process.cwd(), "assets", ...p))

export async function renderOg({ label, title, tint, bg, visual, titleSize = 88 }: RenderOgOptions) {
  const [bold, medium, bgBuf] = await Promise.all([
    asset("fonts", "Geist-Bold.ttf"),
    asset("fonts", "Geist-Medium.ttf"),
    asset("og", bg),
  ])
  const bgSrc = `data:image/jpeg;base64,${bgBuf.toString("base64")}`

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: tint,
          fontFamily: "Geist",
          color: INK,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img
          src={bgSrc}
          width={OG_SIZE.width}
          height={OG_SIZE.height}
          style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "cover" }}
        />

        {/* Monogram */}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 64,
            display: "flex",
            fontSize: 32,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: -0.5,
          }}
        >
          IA
        </div>

        {/* Text zone: x 80–720, vertically centred */}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 64,
            bottom: 64,
            width: 640,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: ACCENT }} />
            <div
              style={{
                display: "flex",
                fontSize: 24,
                fontWeight: 500,
                letterSpacing: 24 * 0.2,
                textTransform: "uppercase",
                color: MUTED,
                lineHeight: 1,
              }}
            >
              {label}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 20,
              maxWidth: 620,
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: titleSize * -0.03,
              lineClamp: 2,
            }}
          >
            {title}
          </div>
        </div>

        {/* URL, bottom-left */}
        <div
          style={{
            position: "absolute",
            left: 80,
            bottom: 64,
            display: "flex",
            fontSize: 24,
            fontWeight: 500,
            lineHeight: 1,
            color: MUTED,
          }}
        >
          irfanariff.com
        </div>

        {/* Visual zone: x 720–1120 */}
        <div
          style={{
            position: "absolute",
            left: 720,
            top: 64,
            width: 400,
            bottom: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Visual kind={visual} />
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Geist", data: bold, weight: 700, style: "normal" },
        { name: "Geist", data: medium, weight: 500, style: "normal" },
      ],
    },
  )
}

function Visual({ kind }: { kind: OgVisual }) {
  if (kind === "grid") {
    const tile = 92
    const gap = 18
    return (
      <div style={{ display: "flex", flexWrap: "wrap", width: tile * 3 + gap * 2, gap }}>
        {Array.from({ length: 9 }, (_, i) => (
          <div
            key={i}
            style={{
              width: tile,
              height: tile,
              borderRadius: 24,
              backgroundColor: i === 5 ? ACCENT : "rgba(255,255,255,0.55)",
              border: i === 5 ? "none" : "1.5px solid rgba(24,24,27,0.10)",
            }}
          />
        ))}
      </div>
    )
  }

  if (kind === "watermark") {
    return (
      <div
        style={{
          display: "flex",
          fontSize: 116,
          fontWeight: 700,
          lineHeight: 1,
          letterSpacing: 116 * -0.03,
          color: "rgba(24,24,27,0.05)",
        }}
      >
        ABOUT
      </div>
    )
  }

  if (kind === "pill") {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "26px 40px",
          borderRadius: 999,
          backgroundColor: INK,
          color: "#ffffff",
          fontSize: 28,
          fontWeight: 500,
          lineHeight: 1,
        }}
      >
        Start a Project →
      </div>
    )
  }

  return null
}
