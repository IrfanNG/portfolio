import type { Metadata } from "next"
import { AboutSection } from "@/components/sections/about"

export const metadata: Metadata = {
  title: "About — Irfan Ariff",
  description: "Full-stack developer in Kuala Lumpur building fast, reliable, visually refined products.",
}

export default function AboutPage() {
  return (
    <div className="flex h-svh items-center overflow-hidden pt-16">
      <AboutSection />
    </div>
  )
}
