"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import gsap from "gsap"
import { cn } from "@/lib/utils"
import { profile } from "@/data/profile"
import { PAGE_TINTS } from "@/lib/silk-bus"
import { useReducedMotion } from "@/components/providers/reduced-motion-provider"
import { usePageTransition, getScroller } from "@/components/providers/page-transition-provider"
import { TransitionLink } from "@/components/shared/transition-link"

const items = [
  { href: "/", label: "Home" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const

const socials = profile.socialLinks.filter((l) => ["instagram", "linkedin", "github", "email"].includes(l.icon))

// Where the page card rests while the menu is open (fractions of the viewport).
const CARD = { x: -0.2, scale: 0.8, rotateY: -9, radius: 20 }
// How far each sheet peeks past the card's right edge, at rest and when its item is hovered.
const PEEK_REST = (i: number) => 8 + (items.length - 1 - i) * 5
const PEEK_HOVER = 52

/**
 * Desktop menu that moves the whole page: the page shrinks, slides left and
 * tilts back like a card, and the links appear beside it. Hovering a link
 * slides that page's coloured sheet out from behind the card.
 * Mobile keeps the pill nav (navbar.tsx).
 */
export function DesktopMenu() {
  const pathname = usePathname()
  const { navigate } = usePageTransition()
  const { prefersReducedMotion } = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const sheetRefs = useRef<(HTMLDivElement | null)[]>([])
  const panelRef = useRef<HTMLDivElement>(null)
  const firstLinkRef = useRef<HTMLAnchorElement | null>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const mounted = useRef(false)

  const close = useCallback(() => {
    setOpen(false)
    setHover(null)
  }, [])

  const cardTo = useCallback((extraX: number) => {
    const w = window.innerWidth
    return {
      x: CARD.x * w + extraX,
      scale: CARD.scale,
      rotationY: CARD.rotateY,
      transformPerspective: 1800,
      transformOrigin: "0% 50%",
    }
  }, [])

  // Open / close: move the stage, fan the sheets out behind it, bring in the links.
  useLayoutEffect(() => {
    const stage = document.getElementById("page-stage")
    const dim = document.getElementById("page-stage-dim")
    const scroller = getScroller()
    const panel = panelRef.current
    if (!stage || !dim || !panel) return
    if (!mounted.current) {
      mounted.current = true
      return
    }
    const d = prefersReducedMotion ? 0 : 1
    const sheets = sheetRefs.current.filter(Boolean) as HTMLDivElement[]
    const links = panel.querySelectorAll("[data-menu-fade]")
    gsap.killTweensOf([stage, dim, ...sheets, ...links])

    if (open) {
      if (scroller) scroller.style.pointerEvents = "none"
      gsap.to(stage, { ...cardTo(0), borderRadius: CARD.radius, duration: 0.85 * d, ease: "expo.inOut" })
      gsap.to(dim, { opacity: 0.18, duration: 0.6 * d, ease: "power2.out" })
      sheets.forEach((sheet, i) => {
        gsap.fromTo(
          sheet,
          { x: 0, scale: 1, rotationY: 0, transformPerspective: 1800, transformOrigin: "0% 50%", autoAlpha: 1 },
          { ...cardTo(PEEK_REST(i)), duration: 0.85 * d, delay: 0.04 * d, ease: "expo.inOut" },
        )
      })
      gsap.fromTo(links, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.6 * d, stagger: 0.05 * d, delay: 0.3 * d, ease: "power3.out" })
      requestAnimationFrame(() => firstLinkRef.current?.focus({ preventScroll: true }))
    } else {
      gsap.to(links, { autoAlpha: 0, x: 20, duration: 0.25 * d, ease: "power2.in" })
      gsap.to(dim, { opacity: 0, duration: 0.5 * d })
      sheets.forEach((sheet) => gsap.to(sheet, { x: 0, scale: 1, rotationY: 0, duration: 0.8 * d, ease: "expo.inOut", onComplete: () => gsap.set(sheet, { autoAlpha: 0 }) }))
      gsap.to(stage, {
        x: 0,
        scale: 1,
        rotationY: 0,
        borderRadius: 0,
        duration: 0.8 * d,
        ease: "expo.inOut",
        // No leftover transform: it would turn the stage into a containing block.
        clearProps: "transform,borderRadius,transformOrigin",
        onComplete: () => {
          if (scroller) scroller.style.pointerEvents = ""
        },
      })
    }
  }, [open, cardTo, prefersReducedMotion])

  // Hovered link: its sheet slides further out from behind the card.
  useEffect(() => {
    if (!open) return
    sheetRefs.current.forEach((sheet, i) => {
      if (!sheet) return
      gsap.to(sheet, { ...cardTo(i === hover ? PEEK_HOVER : PEEK_REST(i)), duration: prefersReducedMotion ? 0 : 0.55, ease: "power3.out", overwrite: "auto" })
    })
  }, [hover, open, cardTo, prefersReducedMotion])

  // Esc closes; clicking the page card closes; resizing recomputes the card.
  useEffect(() => {
    if (!open) return
    const stage = document.getElementById("page-stage")
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close()
        toggleRef.current?.focus()
      }
    }
    const onStage = () => close()
    const onResize = () => {
      if (stage) gsap.set(stage, cardTo(0))
      sheetRefs.current.forEach((s, i) => s && gsap.set(s, cardTo(PEEK_REST(i))))
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("resize", onResize)
    stage?.addEventListener("click", onStage)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("resize", onResize)
      stage?.removeEventListener("click", onStage)
    }
  }, [open, cardTo, close])

  const go = (href: string) => {
    close()
    navigate(href)
  }

  return (
    <div className="hidden md:block">
      {/* Coloured sheets that sit behind the page card. */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[5]">
        {items.map((item, i) => (
          <div
            key={item.href}
            ref={(el) => {
              sheetRefs.current[i] = el
            }}
            className="invisible absolute inset-0 overflow-hidden rounded-[20px]"
            style={{ background: PAGE_TINTS[item.href], zIndex: i }}
          >
            <span className="absolute top-1/2 right-[14px] origin-center translate-x-1/2 -translate-y-1/2 rotate-90 text-[13px] font-medium whitespace-nowrap text-zinc-800">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Home mark, top left, rides on top of the page. */}
      <TransitionLink
        href="/"
        data-intro-nav
        aria-label="Home"
        className={cn(
          "fixed top-6 left-8 z-[45] rounded-full px-1 text-sm font-bold tracking-tight text-zinc-900 transition-opacity duration-300 lg:left-10",
          open && "pointer-events-none opacity-0",
        )}
      >
        IA
      </TransitionLink>

      {/* Menu / Close pill */}
      <button
        ref={toggleRef}
        data-intro-nav
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-controls="desktop-menu-panel"
        className="fixed top-5 right-8 z-[60] inline-flex items-center gap-2.5 rounded-full bg-zinc-900 py-2.5 pr-4 pl-5 text-sm font-medium text-white shadow-[0_8px_30px_-10px_rgba(0,0,0,0.6)] transition-colors hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:right-10"
      >
        <span className="relative block h-[1.25em] overflow-hidden leading-[1.25em]">
          <span className={cn("block transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)]", open && "-translate-y-full")}>Menu</span>
          <span aria-hidden={!open} className={cn("absolute inset-x-0 top-full block transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)]", open && "-translate-y-full")}>Close</span>
        </span>
        <span className="relative block h-3 w-3.5">
          <span className={cn("absolute left-0 top-[3px] h-[1.5px] w-full rounded-full bg-white transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)]", open && "top-[5px] rotate-45")} />
          <span className={cn("absolute left-0 top-[8px] h-[1.5px] w-full rounded-full bg-white transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)]", open ? "top-[5px] -rotate-45" : "w-2/3")} />
        </span>
      </button>

      {/* The links, on the dark ground beside the card. */}
      <div
        id="desktop-menu-panel"
        ref={panelRef}
        aria-hidden={!open}
        className={cn("fixed inset-y-0 right-0 z-[50] w-[33vw] text-white", open ? "pointer-events-auto" : "pointer-events-none")}
      >
        <span data-menu-fade className="invisible absolute top-7 left-0 text-xs text-zinc-500">
          Menu
        </span>
        <nav aria-label="Main" className="absolute top-1/2 left-0 -translate-y-1/2" onMouseLeave={() => setHover(null)}>
          <ul>
            {items.map((item, i) => {
              const current = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
              return (
                <li key={item.href} data-menu-fade className="invisible">
                  <a
                    href={item.href}
                    ref={i === 0 ? firstLinkRef : undefined}
                    tabIndex={open ? 0 : -1}
                    aria-current={current ? "page" : undefined}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                      e.preventDefault()
                      go(item.href)
                    }}
                    className={cn(
                      "block rounded-full py-0.5 text-[clamp(40px,4.6vw,76px)] leading-[1.06] font-medium tracking-tight transition-colors duration-300 outline-none focus-visible:underline focus-visible:underline-offset-8",
                      hover === null || hover === i ? "text-white" : "text-zinc-600",
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
        <div data-menu-fade className="invisible absolute bottom-7 left-0 flex gap-5 text-xs text-zinc-500">
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.url}
              target={s.url.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              tabIndex={open ? 0 : -1}
              className="rounded-full transition-colors hover:text-white"
            >
              {s.icon === "email" ? s.url.replace("mailto:", "") : s.label}
            </a>
          ))}
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {open ? "Menu open" : ""}
      </span>
    </div>
  )
}
