import type { Metadata } from "next"
import { AboutSection } from "@/components/sections/about"

export const metadata: Metadata = {
  title: "About — Irfan Ariff",
  description: "Full-stack developer in Kuala Lumpur building fast, reliable, visually refined products.",
  openGraph: {
    title: "About — Irfan Ariff",
    description: "Full-stack developer in Kuala Lumpur building fast, reliable, visually refined products.",
    url: "/about",
    siteName: "Irfan Ariff",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About — Irfan Ariff",
    description: "Full-stack developer in Kuala Lumpur building fast, reliable, visually refined products.",
  },
}

export default function AboutPage() {
  return (
    <div className="flex h-svh items-center overflow-hidden pt-16">
      <AboutSection />
    </div>
  )
}
