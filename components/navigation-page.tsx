"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import {
  ArrowLeft,
  Camera,
  Volume2,
  VolumeX,
  Pause,
  Play,
  Square,
  Navigation,
  ChevronUp,
  ChevronDown,
  MapPin,
  Navigation2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { NavigationMap, type NavigationInfo } from "@/components/navigation-map"
import { BEIJING_CENTER } from "@/lib/amap"

interface NavigationPageProps {
  onEndNavigation: () => void
  routeId: string | null
}


// 路线起点终点配置
const routeCoordinates: Record<
  string,
  {
    origin: [number, number]
    destination: [number, number]
    title: string
    landmarks: { name: string; story: string; distance: string; eta: string }[]
  }
> = {
  cultural: {
    origin: [116.397428, 39.90923], // 故宫附近
    destination: [116.495, 39.984], // 798艺术区
    title: "文艺博览线",
    landmarks: [
      {
        name: "故宫博物院",
        story: "故宫建于明朝永乐年间，是世界上现存规模最大的宫殿建筑群，被誉为世界五大宫之首...",
        distance: "0.8 公里",
        eta: "3 分钟",
      },
      {
        name: "国家大剧院",
        story: "国家大剧院是中国最高艺术表演中心，由法国建筑师保罗·安德鲁设计，外观如同一颗水上明珠...",
        distance: "1.2 公里",
        eta: "5 分钟",
      },
      {
        name: "798艺术区",
        story: "798艺术区原为国营798厂等电子工业老厂区，如今已成为中国当代艺术的重要聚集地...",
        distance: "2.5 公里",
        eta: "12 分钟",
      },
    ],
  },
  shops: {
    origin: [116.404, 39.939], // 南锣鼓巷
    destination: [116.424, 39.944], // 五道营胡同
    title: "宝藏小店线",
    landmarks: [
      {
        name: "南锣鼓巷",
        story: "南锣鼓巷是北京最古老的街区之一，有着740多年的历史，是最具老北京风情的街巷...",
        distance: "0.5 公里",
        eta: "2 分钟",
      },
      {
        name: "五道营胡同",
        story: "五道营胡同是一条充满文艺气息的胡同，聚集了众多独立设计店铺和特色咖啡馆...",
        distance: "1.0 公里",
        eta: "4 分钟",
      },
    ],
  },
  nature: {
    origin: [116.45, 39.92], // 亮马河起点
    destination: [116.48, 39.94], // 亮马河终点
    title: "滨水绿道线",
    landmarks: [
      {
        name: "亮马河",
        story: "亮马河是北京重要的城市河流，沿岸绿道风景优美，是市民休闲骑行的好去处...",
        distance: "1.5 公里",
        eta: "6 分钟",
      },
    ],
  },
  architecture: {
    origin: [116.46, 39.91], // 国贸CBD
    destination: [116.48, 39.99], // 望京SOHO
    title: "现代建筑线",
    landmarks: [
      {
        name: "国贸CBD",
        story: "北京最繁华的商业中心，汇聚了众多国际知名企业和现代建筑...",
        distance: "2.0 公里",
        eta: "8 分钟",
      },
      {
        name: "望京SOHO",
        story: "由扎哈·哈迪德设计的现代建筑群，是北京的新地标...",
        distance: "3.5 公里",
        eta: "15 分钟",
      },
    ],
  },
}

export function NavigationPage({ onEndNavigation, routeId }: NavigationPageProps) {
  const [isMuted, setIsMuted] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [showStoryCard, setShowStoryCard] = useState(true)
  const [currentLandmarkIndex, setCurrentLandmarkIndex] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [currentSpeed, setCurrentSpeed] = useState(0)
  const [remainingDistance, setRemainingDistance] = useState(0)
  const [nextInstruction, setNextInstruction] = useState("")
  const [audioProgress, setAudioProgress] = useState(0.33)
  const [currentPosition, setCurrentPosition] = useState<[number, number] | null>(null)
  const [isNavigating, setIsNavigating] = useState(true)
  const watchIdRef = useRef<number | null>(null)

  const routeConfig = routeCoordinates[routeId || "cultural"] || routeCoordinates.cultural
  const route = {
    title: routeConfig.title,
    landmarks: routeConfig.landmarks,
  }
  const currentLandmark = route.landmarks[currentLandmarkIndex]

  // 初始化默认位置
  useEffect(() => {
    if (!currentPosition) {
      setCurrentPosition(routeConfig.origin)
    }
  }, [routeConfig.origin])

  // GPS定位
  useEffect(() => {
    if (!isNavigating) return

    // 获取当前位置
    if (navigator.geolocation) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const { longitude, latitude } = position.coords
          setCurrentPosition([longitude, latitude])
        },
        (error) => {
          console.error("GPS定位失败:", error)
          // 使用模拟位置（起点附近）
          if (!currentPosition) {
            setCurrentPosition(routeConfig.origin)
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 1000,
        }
      )
    } else {
      // 不支持GPS，使用模拟位置
      if (!currentPosition) {
        setCurrentPosition(routeConfig.origin)
      }
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
    }
  }, [isNavigating, routeConfig.origin, currentPosition])

  // 导航信息更新
  const handleNavigationInfoUpdate = useCallback((info: NavigationInfo) => {
    setCurrentSpeed(info.currentSpeed)
    setRemainingDistance(info.remainingDistance)
    setNextInstruction(info.nextInstruction)
  }, [])

  // 计时器
  useEffect(() => {
    if (!isPaused && isNavigating) {
      const timer = setInterval(() => {
        setElapsedTime((prev) => prev + 1)
        // 模拟音频进度
        setAudioProgress((prev) => (prev >= 1 ? 0 : prev + 0.01))
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [isPaused, isNavigating])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="h-full flex flex-col relative">
      {/* Map Area */}
      <div className="flex-1 relative bg-muted">
        {/* 导航地图 */}
        <NavigationMap
          origin={routeConfig.origin}
          destination={routeConfig.destination}
          currentPosition={currentPosition}
          isNavigating={isNavigating}
          onNavigationInfoUpdate={handleNavigationInfoUpdate}
          className="w-full h-full"
        />

        {/* Top Controls */}
        <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
          <Button
            variant="secondary"
            size="icon"
            onClick={onEndNavigation}
            className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-md shadow-lg"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>

          <div className="bg-card/90 backdrop-blur-md rounded-full px-4 py-2 shadow-lg">
            <span className="text-sm font-semibold text-foreground">{route.title}</span>
          </div>

          <Button
            variant="secondary"
            size="icon"
            className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-md shadow-lg"
          >
            <Camera className="w-4 h-4 text-accent" />
          </Button>
        </div>

        {/* 导航信息卡片 */}
        <div className="absolute top-20 left-4 right-4 z-10 space-y-2">
          <div className="bg-card/90 backdrop-blur-md rounded-2xl px-4 py-3 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="text-center flex-1">
                <p className="text-xs text-muted-foreground">当前速度</p>
                <p className="text-2xl font-bold text-foreground">
                  {currentSpeed} <span className="text-xs font-normal">km/h</span>
                </p>
              </div>
              <div className="w-px h-8 bg-border" />
              <div className="text-center flex-1">
                <p className="text-xs text-muted-foreground">已骑行</p>
                <p className="text-lg font-bold text-primary">{formatTime(elapsedTime)}</p>
              </div>
              <div className="w-px h-8 bg-border" />
              <div className="text-center flex-1">
                <p className="text-xs text-muted-foreground">剩余距离</p>
                <p className="text-lg font-bold text-foreground">
                  {remainingDistance > 1000
                    ? `${(remainingDistance / 1000).toFixed(1)} km`
                    : `${remainingDistance} m`}
                </p>
              </div>
            </div>
          </div>

          {/* 转向提示 */}
          {nextInstruction && (
            <div className="bg-primary/90 backdrop-blur-md rounded-2xl px-4 py-3 shadow-lg">
              <div className="flex items-center gap-3">
                <Navigation2 className="w-5 h-5 text-primary-foreground flex-shrink-0" />
                <p className="text-sm font-medium text-primary-foreground">{nextInstruction}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Panel */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background to-transparent pt-16 pb-6 px-4 space-y-3">
        {/* Story Card - LBS Triggered */}
        {showStoryCard && currentLandmark && (
          <div className="bg-card rounded-2xl p-4 shadow-xl border border-border/50">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Volume2 className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-foreground">{currentLandmark.name}</h4>
                  <button
                    onClick={() => setShowStoryCard(false)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                  {currentLandmark.story}
                </p>
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${audioProgress * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatTime(Math.floor(audioProgress * 255))} / 4:15
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {!showStoryCard && (
          <button
            onClick={() => setShowStoryCard(true)}
            className="w-full bg-card/80 backdrop-blur rounded-xl p-2 flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <Volume2 className="w-4 h-4" />
            <span>展开文化讲解</span>
            <ChevronUp className="w-4 h-4" />
          </button>
        )}

        {/* Navigation Info Card */}
        <div className="bg-card rounded-2xl p-4 shadow-xl border border-border/50">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs text-muted-foreground">下一站</p>
              <h3 className="font-bold text-foreground text-lg">{currentLandmark?.name || "终点"}</h3>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">预计到达</p>
              <h3 className="font-bold text-primary text-lg">{currentLandmark?.eta || "--"}</h3>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-muted-foreground">距离</p>
              <p className="font-semibold text-foreground">{currentLandmark?.distance || "--"}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">进度</p>
              <p className="font-semibold text-foreground">
                {currentLandmarkIndex + 1} / {route.landmarks.length}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">状态</p>
              <p className={`font-semibold ${isPaused ? "text-amber-500" : "text-primary"}`}>
                {isPaused ? "已暂停" : "骑行中"}
              </p>
            </div>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            size="icon"
            onClick={() => setIsMuted(!isMuted)}
            className={`w-12 h-12 rounded-xl ${isMuted ? "bg-muted" : ""}`}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </Button>
          <Button
            variant="secondary"
            onClick={() => setIsPaused(!isPaused)}
            className="flex-1 h-12 rounded-xl font-medium"
          >
            {isPaused ? <Play className="w-5 h-5 mr-2" /> : <Pause className="w-5 h-5 mr-2" />}
            {isPaused ? "继续骑行" : "暂停"}
          </Button>
          <Button variant="destructive" onClick={onEndNavigation} className="flex-1 h-12 rounded-xl font-medium">
            <Square className="w-4 h-4 mr-2 fill-current" />
            结束骑行
          </Button>
        </div>
      </div>
    </div>
  )
}
