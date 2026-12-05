"use client"

import { useEffect, useRef, useState } from "react"
import { SectionHeading } from "@/components/shared/section-shell"
import { useReducedMotion } from "@/components/providers/reduced-motion-provider"
import { getScroller } from "@/components/providers/page-transition-provider"
import { archive, liveUrl } from "@/data/archive"
import { cn } from "@/lib/utils"

export function WorkArchive() {
  const { prefersReducedMotion } = useReducedMotion()
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  // Loading: the first recording downloads straight away; every other one starts
  // downloading about a screen before it scrolls into view, so it is ready (and
  // already playing) by the time it arrives. Recordings pause once off screen.
  useEffect(() => {
    const root = listRef.current
    if (!root) return
    const videos = Array.from(root.querySelectorAll<HTMLVideoElement>("video"))
    const warm = (v: HTMLVideoElement) => {
      if (v.dataset.warm) return
      v.dataset.warm = "1"
      v.preload = "auto"
      v.load()
    }
    // The page scrolls inside #page-scroller, so observe against it (with the
    // window as root, the scroller would clip everything off screen first).
    const scrollRoot = getScroller()
    if (videos[0]) warm(videos[0])
    if (videos[1]) warm(videos[1])

    const warmIO = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && warm(e.target as HTMLVideoElement)),
      { root: scrollRoot, rootMargin: "120% 0px 120% 0px" },
    )
    const playIO = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const v = e.target as HTMLVideoElement
          if (e.isIntersecting && !prefersReducedMotion) {
            warm(v)
            v.play().catch(() => {})
          } else v.pause()
        }
      },
      { root: scrollRoot, threshold: 0.15 },
    )
    videos.forEach((v) => {
      warmIO.observe(v)
      playIO.observe(v)
    })

    const articles = Array.from(root.querySelectorAll<HTMLElement>("[data-build]"))
    const activeIO = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.build))
      },
      { root: scrollRoot, rootMargin: "-40% 0px -55% 0px" },
    )
    articles.forEach((a) => activeIO.observe(a))
    return () => {
      warmIO.disconnect()
      playIO.disconnect()
      activeIO.disconnect()
    }
  }, [prefersReducedMotion])

  const jump = (i: number) => {
    document.getElementById(`site${archive[i].n}`)?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    })
  }

  return (
    <section className="relative w-full px-4 pt-32 pb-16 md:px-8 md:pt-40 lg:px-16 xl:px-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 grid gap-6 border-b border-zinc-900/10 pb-10 md:mb-16 md:grid-cols-2 md:items-end">
          <SectionHeading label="Work" title="Motion studies" className="mb-0 md:mb-0" />
          <p className="max-w-md text-base leading-relaxed text-zinc-600 md:justify-self-end">
            Nine interactions rebuilt from reference videos, with original Malaysian content.
            Click any recording to try it live.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
          <ol className="sticky top-28 hidden self-start lg:block">
            {archive.map((b, i) => (
              <li key={b.n}>
                <button
                  onClick={() => jump(i)}
                  className={cn(
                    "mb-1 grid w-full grid-cols-[2.6rem_minmax(0,1fr)] items-baseline rounded-full px-4 py-2.5 text-left transition-colors duration-300",
                    i === active ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-900",
                  )}
                >
                  <span className="font-mono text-xs">{b.n}</span>
                  <span className={cn("text-sm", i === active && "font-semibold")}>{b.name}</span>
                </button>
              </li>
            ))}
          </ol>

          <div ref={listRef}>
            {archive.map((b, i) => (
              <article key={b.n} id={`site${b.n}`} data-build={i} className="scroll-mt-28 pb-20 md:pb-28">
                <a
                  href={liveUrl(b.n)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${b.name} live`}
                  className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-zinc-900/10 bg-zinc-900/5"
                >
                  {b.video ? (
                    <video
                      src={b.video}
                      poster={b.still}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      controls={prefersReducedMotion}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.still} alt="" loading="eager" className="absolute inset-0 h-full w-full object-cover" />
                  )}
                </a>

                <div className="mt-5 grid gap-4 md:grid-cols-2 md:gap-8">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight">
                      {b.name} <span className="font-normal text-zinc-500">{b.kind}</span>
                    </h2>
                    <p className="mt-2 max-w-md leading-relaxed text-zinc-700">{b.line}</p>
                  </div>
                  <div className="md:pt-1">
                    <p className="font-mono text-xs leading-relaxed text-zinc-500">
                      site{b.n} · {b.tech}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
