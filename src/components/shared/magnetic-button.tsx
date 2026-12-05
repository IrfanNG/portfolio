"use client"

import { useRef, type ReactNode } from "react"
import { motion } from "framer-motion"
import { useReducedMotion } from "@/components/providers/reduced-motion-provider"
import { cn } from "@/lib/utils"
import { usePageTransition } from "@/components/providers/page-transition-provider"
import { isInternalPage } from "@/components/shared/transition-link"

interface MagneticButtonProps {
  children: ReactNode
  href?: string
  onClick?: () => void
  className?: string
  variant?: "primary" | "outline" | "ghost"
  size?: "sm" | "md" | "lg"
}

export function MagneticButton({
  children,
  href,
  onClick,
  className,
  variant = "primary",
  size = "md",
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { prefersReducedMotion } = useReducedMotion()
  const { navigate, prefetch } = usePageTransition()
  const internal = isInternalPage(href)

  const sizeClasses = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  }

  const variantClasses = {
    primary: "bg-zinc-900 text-white hover:bg-zinc-700 shadow-lg shadow-zinc-900/15",
    outline: "border border-zinc-900/40 text-zinc-900 hover:bg-zinc-900/5",
    ghost: "text-zinc-600 hover:text-zinc-950",
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (prefersReducedMotion || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    ref.current.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`
  }

  const handleMouseLeave = () => {
    if (prefersReducedMotion || !ref.current) return
    ref.current.style.transform = "translate(0px, 0px)"
  }

  const Tag = href ? motion.a : motion.button

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn("pointer-events-auto inline-block rounded-full", className)}
      whileHover={prefersReducedMotion ? {} : { scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 15 }}
    >
      <Tag
        href={href}
        onClick={(e: React.MouseEvent) => {
          onClick?.()
          if (!internal || !href || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          navigate(href)
        }}
        onMouseEnter={internal && href ? () => prefetch(href) : undefined}
        className={cn(
          "inline-flex items-center gap-2 rounded-full font-medium transition-colors",
          sizeClasses[size],
          variantClasses[variant],
          className,
        )}
        target={href?.startsWith("http") ? "_blank" : undefined}
        rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
      >
        {children}
      </Tag>
    </motion.div>
  )
}
