"use client"

import { useCallback, useEffect, useLayoutEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import gsap from "gsap"
import { cn } from "@/lib/utils"
import { useReducedMotion } from "@/components/providers/reduced-motion-provider"
import { usePageTransition } from "@/components/providers/page-transition-provider"
import { TransitionLink } from "@/components/shared/transition-link"

const items = [
  { href: "/", label: "IA", name: "Home" },
  { href: "/work", label: "Work", name: "Work" },
  { href: "/about", label: "About", name: "About" },
  { href: "/contact", label: "Contact", name: "Contact" },
] as const

function indexFor(path: string | null) {
  if (!path) return -1
  if (path === "/") return 0
  return items.findIndex((item, i) => i > 0 && path.startsWith(item.href))
}

/**
 * Mobile pill nav (desktop uses DesktopMenu). A white blob sits behind the current page. When a link
 * is clicked the blob stretches toward it (front edge leads, back edge
 * follows) and snaps into place while the page transition runs.
 * Labels use difference blending so they read on both the pill and the blob.
 */
export function Navbar() {
  const pathname = usePathname()
  const { pendingPath } = usePageTransition()
  const { prefersReducedMotion } = useReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const blobRef = useRef<HTMLSpanElement>(null)
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const edges = useRef({ l: 0, r: 0, ready: false })

  // The blob moves as soon as a link is clicked, not when the route lands.
  const active = indexFor(pendingPath ?? pathname)

  const paint = useCallback(() => {
    const blob = blobRef.current
    if (!blob) return
    const { l, r } = edges.current
    blob.style.transform = `translateX(${l}px)`
    blob.style.width = `${Math.max(0, r - l)}px`
  }, [])

  const target = useCallback((i: number) => {
    const track = trackRef.current
    const item = itemRefs.current[i]
    if (!track || !item) return null
    const t = track.getBoundingClientRect()
    const r = item.getBoundingClientRect()
    return { l: r.left - t.left, r: r.right - t.left }
  }, [])

  useLayoutEffect(() => {
    const blob = blobRef.current
    if (!blob) return
    if (active < 0) {
      gsap.to(blob, { autoAlpha: 0, duration: 0.25 })
      return
    }
    const to = target(active)
    if (!to) return
    const e = edges.current
    gsap.to(blob, { autoAlpha: 1, duration: 0.2 })
    if (!e.ready || prefersReducedMotion) {
      e.l = to.l
      e.r = to.r
      e.ready = true
      paint()
      return
    }
    const right = to.l > e.l
    gsap.killTweensOf(e)
    // Leading edge: quick. Trailing edge: late and soft. The gap is the stretch.
    gsap.to(e, { [right ? "r" : "l"]: right ? to.r : to.l, duration: 0.42, ease: "power3.out", onUpdate: paint })
    gsap.to(e, { [right ? "l" : "r"]: right ? to.l : to.r, duration: 0.7, delay: 0.06, ease: "elastic.out(1, 0.75)", onUpdate: paint })
  }, [active, paint, prefersReducedMotion, target])

  // Keep the blob aligned when fonts load or the window resizes.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const navResize = new ResizeObserver(() => {
      const to = target(active)
      if (!to) return
      gsap.killTweensOf(edges.current)
      edges.current.l = to.l
      edges.current.r = to.r
      paint()
    })
    navResize.observe(track)
    return () => navResize.disconnect()
  }, [active, paint, target])

  return (
    <header
      data-intro-nav
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 pb-2 md:hidden"
    >
      <nav
        aria-label="Main"
        className="pointer-events-auto rounded-full border border-white/10 bg-zinc-950/55 p-1.5 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-md"
      >
        <div ref={trackRef} className="relative isolate flex items-center">
          <span
            ref={blobRef}
            aria-hidden
            className="absolute inset-y-0 left-0 rounded-full bg-white opacity-0"
          />
          {items.map((item, i) => {
            const isActive = i === active
            return (
              <TransitionLink
                key={item.href}
                href={item.href}
                ref={(el: HTMLAnchorElement | null) => {
                  itemRefs.current[i] = el
                }}
                aria-current={isActive ? "page" : undefined}
                aria-label={item.label === item.name ? undefined : item.name}
                className={cn(
                  "group relative rounded-full px-4 py-2.5 text-sm text-white mix-blend-difference outline-none focus-visible:ring-2 focus-visible:ring-white/70 md:px-5",
                  item.label === "IA" ? "font-bold tracking-tight" : "font-medium",
                )}
              >
                <span className="relative block h-[1.25em] overflow-hidden leading-[1.25em]">
                  <span className="block transition-transform duration-300 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:-translate-y-full motion-reduce:transition-none">
                    {item.label}
                  </span>
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-full block transition-transform duration-300 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:-translate-y-full motion-reduce:transition-none"
                  >
                    {item.label}
                  </span>
                </span>
              </TransitionLink>
            )
          })}
        </div>
      </nav>
    </header>
  )
}
