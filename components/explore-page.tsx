"use client"

import { useState, useCallback, memo, useMemo } from "react"
import {
  SlidersHorizontal,
  Sun,
  Moon,
  ChevronRight,
  Landmark,
  Theater,
  Building2,
  TreePine,
  Bot,
  Camera,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { AmapLazy } from "@/components/amap-lazy"
import { SearchWithSuggestions } from "@/components/search-with-suggestions"
import { LazyImage } from "@/components/lazy-image"
import { getCached, setCache } from "@/lib/cache"
import type { AmapPOI } from "@/lib/amap"
import useSWR from "swr"

interface ExplorePageProps {
  onRouteSelect: (routeId: string) => void
  onOpenAIAssistant: () => void
  onViewAllRoutes: (filter?: string) => void
  onOpenPanoramaViewer?: (isDaytime: boolean) => void
}

const featuredRoutes = [
  {
    id: "cultural",
    title: "文艺博览线",
    subtitle: "故宫 → 798艺术区",
    image: "/cultural-art-museum-route-cycling-beijing.jpg",
    gradient: "from-rose-500/20 to-orange-500/20",
    category: "文化",
  },
  {
    id: "shops",
    title: "宝藏小店线",
    subtitle: "胡同里的创意小店",
    image: "/cozy-coffee-shop-hutong-beijing-cycling.jpg",
    gradient: "from-amber-500/20 to-yellow-500/20",
    category: "美食",
  },
  {
    id: "nature",
    title: "滨水绿道线",
    subtitle: "沿河骑行赏风光",
    image: "/riverside-cycling-path-greenway-nature.jpg",
    gradient: "from-cyan-500/20 to-teal-500/20",
    category: "自然",
  },
  {
    id: "architecture",
    title: "现代建筑线",
    subtitle: "CBD → 望京SOHO",
    image: "/modern-architecture-beijing-cycling-cbd.jpg",
    gradient: "from-blue-500/20 to-indigo-500/20",
    category: "建筑",
  },
]

const hotSpots = [
  { id: 1, name: "故宫博物院", icon: Landmark, color: "text-rose-500 bg-rose-500/10", routeId: "cultural" },
  { id: 2, name: "798艺术区", icon: Building2, color: "text-orange-500 bg-orange-500/10", routeId: "cultural" },
  { id: 3, name: "国家大剧院", icon: Theater, color: "text-violet-500 bg-violet-500/10", routeId: "cultural" },
  { id: 4, name: "奥林匹克森林公园", icon: TreePine, color: "text-primary bg-primary/10", routeId: "nature" },
]

const categoryTabs = ["全部", "文化", "美食", "自然", "建筑"]

const cachedFetcher = async (url: string) => {
  const cacheKey = `search:${url}`
  const cached = getCached<any>(cacheKey)
  if (cached) return cached

  const res = await fetch(url)
  const data = await res.json()
  setCache(cacheKey, data)
  return data
}

function ExplorePageComponent({ onRouteSelect, onOpenAIAssistant, onViewAllRoutes, onOpenPanoramaViewer }: ExplorePageProps) {
  const [isDaytime, setIsDaytime] = useState(true)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedFilters, setSelectedFilters] = useState({
    difficulty: [] as string[],
    duration: [] as string[],
    type: [] as string[],
  })
  const [activeCategory, setActiveCategory] = useState("全部")
  const [selectedLocation, setSelectedLocation] = useState<[number, number] | null>(null)
  const [mapInstance, setMapInstance] = useState<any>(null)

  const { data: poiData } = useSWR(
    activeCategory !== "全部" ? `/api/amap/search?category=${encodeURIComponent(activeCategory)}` : null,
    cachedFetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 5000,
      keepPreviousData: true,
    },
  )

  const pois: AmapPOI[] = poiData?.pois || []

  const filteredRoutes = useMemo(() => {
    if (activeCategory === "全部") return featuredRoutes
    return featuredRoutes.filter((route) => route.category === activeCategory)
  }, [activeCategory])

  const handleMapReady = useCallback((map: any) => {
    setMapInstance(map)
  }, [])

  const handleSelectPlace = useCallback((location: [number, number], name: string) => {
    setSelectedLocation(location)
  }, [])

  const handlePoiClick = useCallback((poi: AmapPOI) => {
    // POI 点击处理
  }, [])

  const handleCategoryChange = useCallback((category: string) => {
    setActiveCategory(category)
  }, [])

  const toggleFilter = useCallback((category: keyof typeof selectedFilters, value: string) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [category]: prev[category].includes(value)
        ? prev[category].filter((v) => v !== value)
        : [...prev[category], value],
    }))
  }, [])

  const applyFilters = useCallback(() => {
    setIsFilterOpen(false)
    onViewAllRoutes()
  }, [onViewAllRoutes])

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <span className="text-primary-foreground text-sm font-bold">AI</span>
          </div>
          <span className="font-bold text-xl text-foreground tracking-tight">AIRide</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full w-9 h-9 touch-manipulation"
            onClick={onOpenAIAssistant}
          >
            <Bot className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto hide-scrollbar px-5 pb-4 space-y-5 overscroll-contain">
        <div className="flex gap-2">
          <SearchWithSuggestions onSelectRoute={onRouteSelect} onSelectPlace={handleSelectPlace} className="flex-1" />
          <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <SheetTrigger asChild>
              <Button
                size="icon"
                className="w-12 h-12 rounded-2xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 touch-manipulation active:scale-95 transition-transform"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[500px] rounded-t-3xl">
              <SheetHeader>
                <SheetTitle>筛选路线</SheetTitle>
                <SheetDescription>根据你的偏好筛选最适合的骑行路线</SheetDescription>
              </SheetHeader>
              <div className="py-6 space-y-6">
                <div>
                  <h3 className="font-semibold mb-3">难度等级</h3>
                  <div className="flex gap-2">
                    {["简单", "中等", "困难"].map((level) => (
                      <button
                        key={level}
                        onClick={() => toggleFilter("difficulty", level)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all touch-manipulation active:scale-95 ${
                          selectedFilters.difficulty.includes(level)
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-3">骑行时长</h3>
                  <div className="flex gap-2">
                    {["1小时内", "1-2小时", "2小时以上"].map((duration) => (
                      <button
                        key={duration}
                        onClick={() => toggleFilter("duration", duration)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all touch-manipulation active:scale-95 ${
                          selectedFilters.duration.includes(duration)
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                      >
                        {duration}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-3">路线类型</h3>
                  <div className="flex flex-wrap gap-2">
                    {["文化", "美食", "自然", "建筑"].map((type) => (
                      <button
                        key={type}
                        onClick={() => toggleFilter("type", type)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all touch-manipulation active:scale-95 ${
                          selectedFilters.type.includes(type)
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="absolute bottom-6 left-6 right-6">
                <Button
                  onClick={applyFilters}
                  className="w-full h-12 rounded-xl touch-manipulation active:scale-[0.98]"
                >
                  应用筛选
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <section>
          <div className="flex gap-2 overflow-x-auto hide-scrollbar -mx-5 px-5 mb-3 snap-x snap-mandatory">
            {categoryTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => handleCategoryChange(tab)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all snap-start touch-manipulation active:scale-95 ${
                  activeCategory === tab
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <AmapLazy
            className="h-48"
            pois={pois}
            selectedLocation={selectedLocation}
            onMapReady={handleMapReady}
            onPoiClick={handlePoiClick}
          />
          {pois.length > 0 && (
            <p className="text-xs text-muted-foreground mt-2 text-center">
              已在地图上标记 {pois.length} 个{activeCategory}类兴趣点
            </p>
          )}
        </section>

        {/* Featured Routes - 使用 LazyImage */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground">特色路线推荐</h2>
            <button
              onClick={() => onViewAllRoutes()}
              className="text-sm text-primary font-medium flex items-center gap-0.5 hover:gap-1 transition-all touch-manipulation"
            >
              查看全部 <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto hide-scrollbar -mx-5 px-5 pb-2 snap-x snap-mandatory">
            {filteredRoutes.map((route) => (
              <button
                key={route.id}
                onClick={() => onRouteSelect(route.id)}
                className="min-w-[200px] group snap-start touch-manipulation"
              >
                <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-br ${route.gradient} p-1`}>
                  <div className="rounded-xl overflow-hidden bg-card">
                    <LazyImage src={route.image} alt={route.title} className="h-28 w-full" />
                    <div className="p-3">
                      <h3 className="font-semibold text-foreground text-left">{route.title}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5 text-left">{route.subtitle}</p>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 3D Preview Section - 使用 LazyImage */}
        <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-accent/10 p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-semibold text-foreground">夏季绿荫骑行</h3>
              <p className="text-xs text-muted-foreground mt-0.5">3D 沉浸式场景预览</p>
            </div>
            <div className="flex bg-card rounded-full p-1 shadow-sm">
              <button
                onClick={() => setIsDaytime(true)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all touch-manipulation ${
                  isDaytime
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Sun className="w-3 h-3" /> 白天
              </button>
              <button
                onClick={() => setIsDaytime(false)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all touch-manipulation ${
                  !isDaytime ? "bg-foreground text-background shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Moon className="w-3 h-3" /> 夜晚
              </button>
            </div>
          </div>
          <div className="relative h-36 rounded-2xl overflow-hidden bg-muted">
            <LazyImage
              src={
                isDaytime
                  ? "/placeholder.svg?height=180&width=400&query=sunny cycling path tree lined road 3D render daytime"
                  : "/placeholder.svg?height=180&width=400&query=night cycling path city lights 3D render evening"
              }
              alt="3D场景预览"
              className="w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <span className="text-xs text-card font-medium bg-foreground/60 backdrop-blur px-2 py-1 rounded-full">
                {isDaytime ? "清晨 7:00" : "夜间 20:00"}
              </span>
              <Button
                size="sm"
                className="h-7 rounded-full text-xs bg-card/90 text-foreground hover:bg-card touch-manipulation"
                onClick={() => onOpenPanoramaViewer?.(isDaytime)}
              >
                进入场景
              </Button>
            </div>
          </div>
        </section>

        {/* AR Photo Section */}
        <section className="rounded-2xl overflow-hidden bg-gradient-to-r from-violet-500/10 to-pink-500/10 p-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center flex-shrink-0 shadow-lg">
              <Camera className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">AR 卡通合影</h3>
              <p className="text-xs text-muted-foreground mt-0.5">与可爱卡通形象互动拍照</p>
            </div>
            <Button
              size="sm"
              className="rounded-full bg-gradient-to-r from-violet-500 to-pink-500 text-white border-0 hover:opacity-90 touch-manipulation active:scale-95"
            >
              立即体验
            </Button>
          </div>
        </section>

        {/* Hot Spots */}
        <section>
          <h2 className="font-semibold text-foreground mb-4">热门骑行点</h2>
          <div className="grid grid-cols-2 gap-3">
            {hotSpots.map((spot) => {
              const Icon = spot.icon
              return (
                <button
                  key={spot.id}
                  onClick={() => onRouteSelect(spot.routeId)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-muted/50 hover:bg-muted active:bg-muted/80 transition-colors text-left group touch-manipulation"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${spot.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
                    {spot.name}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        {/* AI Assistant Card */}
        <section
          className="rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 p-4 cursor-pointer hover:shadow-lg active:shadow-md transition-shadow touch-manipulation"
          onClick={onOpenAIAssistant}
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Bot className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">AI 骑行助手</h3>
              <p className="text-xs text-muted-foreground mt-0.5">路线推荐、景点介绍、骑行问答</p>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </div>
        </section>

        {/* Tips Card */}
        <section className="rounded-2xl bg-gradient-to-br from-accent/20 to-secondary p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/30 flex items-center justify-center flex-shrink-0">
              <Sun className="w-5 h-5 text-accent-foreground" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">骑行小贴士</h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                夏季骑行建议选择清晨或傍晚时段，避免高温，记得补充水分和防晒。
              </p>
              <button className="text-primary text-xs font-medium mt-2 hover:underline touch-manipulation">
                查看更多建议 →
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export const ExplorePage = memo(ExplorePageComponent)
