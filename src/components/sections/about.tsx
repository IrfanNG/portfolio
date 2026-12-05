"use client"

import { useState, useRef } from "react"
import { motion } from "framer-motion"
import { SectionShell, SectionHeading, SectionWatermark } from "@/components/shared/section-shell"
import { profile } from "@/data/profile"

export function AboutSection() {
  return (
    <SectionShell id="about" className="relative py-6 md:py-10">
      <SectionWatermark>ABOUT</SectionWatermark>
      <SectionHeading label="About" title="The Developer Behind the Code" className="mb-6 md:mb-10" />

      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0, 1] }}
        >
          <p className="text-base leading-relaxed text-zinc-700">
            I&apos;m a full-stack developer based in {profile.location}, focused on building fast,
            reliable, and visually refined digital products. I work across websites, web apps,
            dashboards, and internal systems — combining clean engineering with thoughtful interface
            craft.
          </p>
        </motion.div>

        <FactsPanel />
      </div>
    </SectionShell>
  )
}

function FactsPanel() {
  const [hovered, setHovered] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const facts = [
    { label: "Location", value: `Based in ${profile.location}` },
    { label: "Focus", value: "Focused on freelance systems" },
    { label: "Scope", value: "Frontend, backend, and deployment" },
    { label: "Status", value: "Available for selected projects" },
  ]

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.1, 0, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="rounded-3xl border bg-white/35 p-5 backdrop-blur-sm transition-colors duration-500 md:p-8"
      style={{
        borderColor: hovered ? "rgba(24,24,27,0.35)" : "rgba(24,24,27,0.12)",
      }}
    >
      <h3 className="mb-5 text-xs font-medium uppercase tracking-[0.15em] text-zinc-600">
        Quick Facts
      </h3>

      <div className="space-y-4">
        {facts.map((fact) => (
          <div key={fact.label} className="flex items-baseline gap-4">
            <span className="w-16 shrink-0 text-[10px] uppercase tracking-wider text-zinc-500">
              {fact.label}
            </span>
            <span
              className="h-px flex-1 transition-colors duration-500"
              style={{ background: hovered ? "rgba(24,24,27,0.25)" : "rgba(24,24,27,0.1)" }}
            />
            <span className="text-sm text-zinc-800">{fact.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
