"use client"

import { useState, useRef, useEffect, memo } from "react"
import { cn } from "@/lib/utils"

interface LazyImageProps {
  src: string
  alt: string
  className?: string
  placeholderClassName?: string
  onLoad?: () => void
}

function LazyImageComponent({ src, alt, className, placeholderClassName, onLoad }: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [isInView, setIsInView] = useState(false)
  const imgRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: "100px", threshold: 0.1 },
    )

    if (imgRef.current) {
      observer.observe(imgRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <div ref={imgRef} className={cn("relative overflow-hidden", className)}>
      {/* 占位背景 */}
      <div
        className={cn(
          "absolute inset-0 bg-muted animate-pulse transition-opacity duration-300",
          isLoaded ? "opacity-0" : "opacity-100",
          placeholderClassName,
        )}
      />

      {/* 实际图片 */}
      {isInView && (
        <img
          src={src || "/placeholder.svg"}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => {
            setIsLoaded(true)
            onLoad?.()
          }}
          className={cn(
            "w-full h-full object-cover transition-opacity duration-300",
            isLoaded ? "opacity-100" : "opacity-0",
          )}
        />
      )}
    </div>
  )
}

export const LazyImage = memo(LazyImageComponent)
