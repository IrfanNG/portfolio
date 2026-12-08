import { renderOg, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og"

export const runtime = "nodejs"
export const dynamic = "force-static"
export const alt = "About — The Developer Behind the Code"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return renderOg({
    label: "About",
    title: "The Developer Behind the Code",
    tint: "#f7d6c4",
    bg: "bg-about.jpg",
    // largest size that keeps the title to 2 lines within 620px
    titleSize: 80,
    visual: "watermark",
  })
}
