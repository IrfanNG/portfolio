"use client"

import type { AnchorHTMLAttributes, MouseEvent, Ref } from "react"
import { usePageTransition } from "@/components/providers/page-transition-provider"

/** True for links that should go through the page transition. */
export function isInternalPage(href?: string) {
  return !!href && href.startsWith("/") && !href.startsWith("/archive/") && !href.startsWith("//")
}

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; ref?: Ref<HTMLAnchorElement> }

/** An <a> that plays the page transition for internal pages and behaves normally otherwise. */
export function TransitionLink({ href, onClick, onMouseEnter, ...rest }: Props) {
  const { navigate, prefetch } = usePageTransition()

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || !isInternalPage(href)) return
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(href)
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      onMouseEnter={(e) => {
        onMouseEnter?.(e)
        if (isInternalPage(href)) prefetch(href)
      }}
      {...rest}
    />
  )
}
