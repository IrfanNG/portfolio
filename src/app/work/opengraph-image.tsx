import { renderOg, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og"

export const runtime = "nodejs"
export const dynamic = "force-static"
export const alt = "Work — Nine motion studies, live."
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return renderOg({
    label: "Work",
    title: "Nine motion studies, live.",
    tint: "#c9ecd9",
    bg: "bg-work.jpg",
    visual: "grid",
  })
}
