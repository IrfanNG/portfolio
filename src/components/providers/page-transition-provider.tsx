"use client"

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { usePathname, useRouter } from "next/navigation"
import gsap from "gsap"
import { useReducedMotion } from "./reduced-motion-provider"
import { setSilkTint, surgeSilk, tintFor } from "@/lib/silk-bus"

type PageTransition = {
  /** Navigate with the leave animation + silk surge. */
  navigate: (href: string) => void
  /** Path being navigated to while the leave animation runs, else null. */
  pendingPath: string | null
  prefetch: (href: string) => void
}

const PageTransitionContext = createContext<PageTransition>({
  navigate: () => {},
  pendingPath: null,
  prefetch: () => {},
})

export function usePageTransition() {
  return useContext(PageTransitionContext)
}

const LEAVE = 0.38
const ENTER = 0.8

/**
 * Wraps the page content. On navigation: the silk surges, the old page lifts
 * and blurs away, the route changes, the new page rises in. Back/forward
 * buttons get the surge and the enter half.
 */
/** The inner element that scrolls (the window itself never scrolls). */
export function getScroller() {
  return typeof document === "undefined" ? null : document.getElementById("page-scroller")
}

export function PageTransitionProvider({
  children,
  chrome,
  background,
}: {
  children: ReactNode
  chrome?: ReactNode
  background?: ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { prefersReducedMotion } = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const leavingRef = useRef(false)
  const firstRef = useRef(true)
  const [pendingPath, setPendingPath] = useState<string | null>(null)

  const prefetch = useCallback((href: string) => {
    if (href.startsWith("/") && !href.startsWith("/archive/")) router.prefetch(href)
  }, [router])

  const navigate = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname.startsWith("/archive/")) {
        window.location.href = url.href
        return
      }
      if (url.pathname === pathname) {
        getScroller()?.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" })
        return
      }
      if (leavingRef.current) return

      setPendingPath(url.pathname)
      setSilkTint(tintFor(url.pathname))
      surgeSilk()
      const el = containerRef.current
      if (prefersReducedMotion || !el) {
        router.push(url.pathname + url.hash)
        return
      }

      leavingRef.current = true
      const blur = window.matchMedia("(pointer: fine)").matches
      gsap.to(el, {
        autoAlpha: 0,
        y: -28,
        filter: blur ? "blur(10px)" : "none",
        duration: LEAVE,
        ease: "power2.in",
        overwrite: true,
        onComplete: () => router.push(url.pathname + url.hash),
      })
    },
    [pathname, prefersReducedMotion, router],
  )

  // Home, About and Contact fit one screen and never scroll; Work scrolls.
  useLayoutEffect(() => {
    const scroller = getScroller()
    if (scroller) scroller.dataset.scroll = pathname === "/work" ? "auto" : "lock"
  }, [pathname])

  useLayoutEffect(() => {
    if (firstRef.current) {
      firstRef.current = false
      return
    }
    const el = containerRef.current
    const fromLink = leavingRef.current
    leavingRef.current = false
    setPendingPath(null)
    getScroller()?.scrollTo({ top: 0, behavior: "instant" })
    if (!fromLink) surgeSilk() // back / forward button
    if (!el || prefersReducedMotion) {
      if (el) gsap.set(el, { clearProps: "all" })
      return
    }
    const blur = window.matchMedia("(pointer: fine)").matches
    gsap.fromTo(
      el,
      { autoAlpha: 0, y: 36, filter: blur ? "blur(10px)" : "none" },
      {
        autoAlpha: 1,
        y: 0,
        filter: "blur(0px)",
        duration: ENTER,
        delay: 0.12,
        ease: "power3.out",
        overwrite: true,
        clearProps: "transform,filter,visibility,opacity",
      },
    )
  }, [pathname, prefersReducedMotion])

  return (
    <PageTransitionContext.Provider value={{ navigate, pendingPath, prefetch }}>
      {chrome}
      {/* The stage is the whole page as one card: the desktop menu moves it. */}
      <div id="page-stage" className="page-stage">
        {background}
        <div id="page-scroller" className="page-scroller" data-scroll="lock">
          <div ref={containerRef} className="relative z-10">
            {children}
          </div>
        </div>
        <div id="page-stage-dim" aria-hidden className="page-stage-dim" />
      </div>
    </PageTransitionContext.Provider>
  )
}
