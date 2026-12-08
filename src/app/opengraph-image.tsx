import { renderOg, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og"

export const runtime = "nodejs"
export const dynamic = "force-static"
export const alt = "Irfan Ariff — Software Developer"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return renderOg({
    label: "Software Developer",
    title: "Irfan Ariff",
    tint: "#d9d0f4",
    bg: "bg-home.jpg",
    visual: "none",
    titleSize: 128,
  })
}
