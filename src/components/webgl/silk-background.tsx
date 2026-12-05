"use client"

// Must evaluate before R3F's <Canvas> mounts its internal THREE.Clock.
import "@/lib/suppress-three-clock-warning"

import { Suspense, useEffect } from "react"
import { usePathname } from "next/navigation"
import { Canvas } from "@react-three/fiber"
import { useReducedMotion } from "@/components/providers/reduced-motion-provider"
import { setSilkTint, tintFor } from "@/lib/silk-bus"
import { DeveloperDeskScene } from "./developer-desk-scene"

/**
 * The liquid-silk background. Mounted once in the root layout, so it keeps
 * running across page changes instead of reloading. Each page has its own
 * pastel; the silk eases from one to the next during the transition.
 */
export function SilkBackground() {
  const { prefersReducedMotion } = useReducedMotion()
  const pathname = usePathname()

  useEffect(() => {
    setSilkTint(tintFor(pathname))
  }, [pathname])

  if (prefersReducedMotion) {
    return (
      <div
        aria-hidden
        className="absolute inset-0 z-0 transition-colors duration-700"
        style={{ background: tintFor(pathname) }}
      />
    )
  }

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0" data-hero-ambient>
      <Canvas
        frameloop="always"
        camera={{ position: [0, 0, 6], fov: 60 }}
        dpr={[1, 1]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
        style={{ background: "#e8e3f6" }}
      >
        <Suspense fallback={null}>
          <DeveloperDeskScene />
        </Suspense>
      </Canvas>
    </div>
  )
}
