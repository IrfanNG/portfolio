import type { Metadata } from "next"
import { ContactSection } from "@/components/sections/contact"

export const metadata: Metadata = {
  title: "Contact — Irfan Ariff",
  description: "Have a project in mind? Send a short brief on WhatsApp.",
}

export default function ContactPage() {
  return (
    <div className="flex h-svh items-center overflow-hidden pt-16">
      <ContactSection />
    </div>
  )
}
