"use client"

import { useState, useCallback } from "react"
import { X, Sun, Moon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { GaussianSplatScene } from "@/components/gaussian-splat-scene"

interface PanoramaViewerPageProps {
  onBack: () => void
  initialIsDaytime?: boolean
}

export function PanoramaViewerPage({ onBack, initialIsDaytime = true }: PanoramaViewerPageProps) {
  const [isDaytime, setIsDaytime] = useState(initialIsDaytime)

  const panoramaImage = isDaytime ? "/panorama/daytiime.jpg" : "/panorama/nighttime.jpg"

  return (
    <div className="h-full w-full relative bg-black">
      {/* 3D 高斯泼溅场景 */}
      <div className="absolute inset-0">
        <GaussianSplatScene panoramaImage={panoramaImage} isDaytime={isDaytime} />
      </div>

      {/* 顶部控制栏 */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/60 via-black/40 to-transparent p-4">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="rounded-full bg-black/40 backdrop-blur text-white hover:bg-black/60 border border-white/20"
          >
            <X className="w-5 h-5" />
          </Button>

          <div className="flex bg-black/40 backdrop-blur rounded-full p-1 border border-white/20">
            <button
              onClick={() => setIsDaytime(true)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                isDaytime
                  ? "bg-white/20 text-white shadow-sm"
                  : "text-white/70 hover:text-white"
              }`}
            >
              <Sun className="w-4 h-4" /> 白天
            </button>
            <button
              onClick={() => setIsDaytime(false)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                !isDaytime
                  ? "bg-white/20 text-white shadow-sm"
                  : "text-white/70 hover:text-white"
              }`}
            >
              <Moon className="w-4 h-4" /> 夜晚
            </button>
          </div>
        </div>
      </div>

      {/* 底部提示 */}
      <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/60 via-black/40 to-transparent p-4">
        <div className="text-center">
          <p className="text-white/80 text-sm mb-2">夏季绿荫骑行 • 360° 虚拟体验</p>
          <p className="text-white/60 text-xs">拖动旋转视角 • 滚轮缩放</p>
        </div>
      </div>
    </div>
  )
}
