import { renderOg, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og"

export const runtime = "nodejs"
export const dynamic = "force-static"
export const alt = "Contact — Let's Build Something Together"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return renderOg({
    label: "Contact",
    title: "Let's Build Something Together",
    tint: "#cbe1f6",
    bg: "bg-contact.jpg",
    // largest size that keeps the title to 2 lines within 620px
    titleSize: 64,
    visual: "pill",
  })
}
