"use client"

import { useState, useRef, useEffect, memo, Suspense, lazy } from "react"
import { Loader2, MapPin } from "lucide-react"
import type { AmapPOI } from "@/lib/amap"

// 懒加载地图组件
const AmapContainer = lazy(() =>
  import("@/components/amap-container").then((mod) => ({
    default: mod.AmapContainer,
  })),
)

interface AmapLazyProps {
  onMapReady?: (map: any) => void
  pois?: AmapPOI[]
  selectedLocation?: [number, number] | null
  onPoiClick?: (poi: AmapPOI) => void
  className?: string
}

function MapLoadingFallback({ className }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center bg-muted rounded-2xl ${className}`}>
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="text-sm text-muted-foreground">地图加载中...</span>
      </div>
    </div>
  )
}

function AmapLazyComponent(props: AmapLazyProps) {
  const [shouldLoad, setShouldLoad] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // 使用 Intersection Observer 实现懒加载
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true)
          observer.disconnect()
        }
      },
      { rootMargin: "200px", threshold: 0.1 },
    )

    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <div ref={containerRef} className={props.className}>
      {shouldLoad ? (
        <Suspense fallback={<MapLoadingFallback className="h-full" />}>
          <AmapContainer {...props} />
        </Suspense>
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-muted rounded-2xl">
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <MapPin className="w-8 h-8" />
            <span className="text-sm">滚动加载地图</span>
          </div>
        </div>
      )}
    </div>
  )
}

export const AmapLazy = memo(AmapLazyComponent)
