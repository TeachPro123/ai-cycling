"use client"

import { useState, useMemo, useCallback, memo, useEffect } from "react"
import {
  Search,
  SlidersHorizontal,
  Clock,
  MapPin,
  Gauge,
  ChevronRight,
  Landmark,
  Coffee,
  TreePine,
  Building2,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AmapLazy } from "@/components/amap-lazy"
import { LazyImage } from "@/components/lazy-image"
import { useDebounce } from "@/hooks/use-debounce"
import { getCached, setCache } from "@/lib/cache"
import type { AmapPOI } from "@/lib/amap"
import useSWR from "swr"

interface RoutesListPageProps {
  onRouteSelect: (routeId: string) => void
  initialFilter?: string
}

const allRoutes = [
  {
    id: "cultural",
    title: "文艺博览线",
    subtitle: "故宫 → 798艺术区",
    description: "穿越历史与现代的文化之旅",
    duration: "2小时15分",
    distance: "8.6公里",
    difficulty: "中等",
    icon: Landmark,
    color: "text-rose-500 bg-rose-500/10",
    image: "/cultural-art-museum-route-cycling-beijing.jpg",
    category: "文化",
  },
  {
    id: "shops",
    title: "宝藏小店线",
    subtitle: "胡同里的创意小店",
    description: "探索胡同深处的创意天地",
    duration: "1小时45分",
    distance: "5.2公里",
    difficulty: "简单",
    category: "美食",
    icon: Coffee,
    color: "text-amber-500 bg-amber-500/10",
    image: "/cozy-coffee-shop-hutong-beijing-cycling.jpg",
  },
  {
    id: "nature",
    title: "滨水绿道线",
    subtitle: "沿河骑行赏风光",
    description: "沿河骑行，享受自然风光",
    duration: "1小时30分",
    distance: "6.8公里",
    difficulty: "简单",
    category: "自然",
    icon: TreePine,
    color: "text-emerald-500 bg-emerald-500/10",
    image: "/riverside-cycling-path-greenway-nature.jpg",
  },
  {
    id: "architecture",
    title: "现代建筑线",
    subtitle: "CBD → 望京SOHO",
    description: "打卡现代都市建筑地标",
    duration: "2小时",
    distance: "7.5公里",
    difficulty: "中等",
    category: "建筑",
    icon: Building2,
    color: "text-blue-500 bg-blue-500/10",
    image: "/modern-architecture-beijing-cycling-cbd.jpg",
  },
]

const filters = ["全部", "文化", "美食", "自然", "建筑"]

const cachedFetcher = async (url: string) => {
  const cacheKey = `routes:${url}`
  const cached = getCached<any>(cacheKey)
  if (cached) return cached

  const res = await fetch(url)
  const data = await res.json()
  setCache(cacheKey, data)
  return data
}

function RoutesListPageComponent({ onRouteSelect, initialFilter }: RoutesListPageProps) {
  const [activeFilter, setActiveFilter] = useState(initialFilter || "全部")
  const [searchQuery, setSearchQuery] = useState("")
  const [showFilterPanel, setShowFilterPanel] = useState(false)
  const [sortBy, setSortBy] = useState<"default" | "distance" | "duration">("default")
  const [showMap, setShowMap] = useState(true)

  const debouncedSearchQuery = useDebounce(searchQuery, 300)

  const { data: poiData } = useSWR(
    activeFilter !== "全部" ? `/api/amap/search?category=${encodeURIComponent(activeFilter)}` : null,
    cachedFetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 5000,
      keepPreviousData: true,
    },
  )

  const pois: AmapPOI[] = poiData?.pois || []

  useEffect(() => {
    if (initialFilter) {
      setActiveFilter(initialFilter)
    }
  }, [initialFilter])

  const filteredRoutes = useMemo(() => {
    let routes = allRoutes

    if (activeFilter !== "全部") {
      routes = routes.filter((route) => route.category === activeFilter)
    }

    if (debouncedSearchQuery.trim()) {
      const query = debouncedSearchQuery.toLowerCase()
      routes = routes.filter(
        (route) =>
          route.title.toLowerCase().includes(query) ||
          route.description.toLowerCase().includes(query) ||
          route.subtitle.toLowerCase().includes(query),
      )
    }

    if (sortBy === "distance") {
      routes = [...routes].sort((a, b) => Number.parseFloat(a.distance) - Number.parseFloat(b.distance))
    } else if (sortBy === "duration") {
      routes = [...routes].sort((a, b) => {
        const getMinutes = (d: string) => {
          const match = d.match(/(\d+)小时(\d+)?分?/)
          if (match) {
            return Number.parseInt(match[1]) * 60 + (Number.parseInt(match[2]) || 0)
          }
          return Number.parseInt(d) || 0
        }
        return getMinutes(a.duration) - getMinutes(b.duration)
      })
    }

    return routes
  }, [activeFilter, debouncedSearchQuery, sortBy])

  const handleClearSearch = useCallback(() => {
    setSearchQuery("")
  }, [])

  const handleFilterClick = useCallback((filter: string) => {
    setActiveFilter(filter)
  }, [])

  const handlePoiClick = useCallback((poi: AmapPOI) => {
    // POI 点击处理
  }, [])

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="px-5 pt-4 pb-3">
        <h1 className="text-xl font-bold text-foreground">骑行路线</h1>
        <p className="text-sm text-muted-foreground mt-1">发现适合你的骑行路线</p>
      </header>

      {/* Search & Filter */}
      <div className="px-5 space-y-3 pb-3">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="搜索路线..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="search"
              className="pl-10 pr-10 h-11 rounded-xl bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/50 touch-manipulation"
            />
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted-foreground/20 active:bg-muted-foreground/30 transition-colors touch-manipulation"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>
          <Button
            size="icon"
            variant={showFilterPanel ? "default" : "secondary"}
            className="w-11 h-11 rounded-xl touch-manipulation active:scale-95 transition-transform"
            onClick={() => setShowFilterPanel(!showFilterPanel)}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </Button>
        </div>

        {showFilterPanel && (
          <div className="bg-card rounded-xl border border-border/50 p-3 space-y-3 animate-in slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">排序方式</span>
              <button onClick={() => setShowFilterPanel(false)} className="touch-manipulation">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
            <div className="flex gap-2">
              {[
                { key: "default", label: "默认" },
                { key: "distance", label: "距离最短" },
                { key: "duration", label: "时间最短" },
              ].map((option) => (
                <button
                  key={option.key}
                  onClick={() => setSortBy(option.key as typeof sortBy)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all touch-manipulation active:scale-95 ${
                    sortBy === option.key
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <span className="text-sm text-muted-foreground">显示地图</span>
              <button
                onClick={() => setShowMap(!showMap)}
                className={`w-10 h-6 rounded-full transition-colors touch-manipulation ${showMap ? "bg-primary" : "bg-muted"}`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${showMap ? "translate-x-4" : "translate-x-0.5"}`}
                />
              </button>
            </div>
          </div>
        )}

        <div className="flex gap-2 overflow-x-auto hide-scrollbar -mx-5 px-5 snap-x snap-mandatory overscroll-x-contain">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => handleFilterClick(filter)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all snap-start touch-manipulation active:scale-95 ${
                activeFilter === filter
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {showMap && (
        <div className="px-5 pb-3">
          <AmapLazy className="h-36" pois={pois} onPoiClick={handlePoiClick} />
          {pois.length > 0 && (
            <p className="text-xs text-muted-foreground mt-2 text-center">
              已标记 {pois.length} 个{activeFilter}类兴趣点
            </p>
          )}
        </div>
      )}

      <div className="px-5 pb-2">
        <p className="text-xs text-muted-foreground">
          共 {filteredRoutes.length} 条路线
          {activeFilter !== "全部" && ` · ${activeFilter}类`}
          {debouncedSearchQuery && ` · 搜索"${debouncedSearchQuery}"`}
        </p>
      </div>

      {/* Routes List */}
      <main className="flex-1 overflow-y-auto hide-scrollbar px-5 pb-4 space-y-3 overscroll-contain">
        {filteredRoutes.map((route) => {
          const Icon = route.icon
          return (
            <button
              key={route.id}
              onClick={() => onRouteSelect(route.id)}
              className="w-full bg-card rounded-2xl border border-border/50 overflow-hidden hover:border-primary/30 hover:shadow-lg active:shadow-md transition-all group text-left touch-manipulation"
            >
              <div className="flex">
                <LazyImage src={route.image} alt={route.title} className="w-28 h-28 flex-shrink-0" />
                <div className="flex-1 p-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${route.color}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {route.title}
                      </h3>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">{route.description}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {route.distance}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {route.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Gauge className="w-3 h-3" />
                      {route.difficulty}
                    </span>
                  </div>
                </div>
                <div className="flex items-center pr-3">
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>
            </button>
          )
        })}

        {filteredRoutes.length === 0 && (
          <div className="py-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted/50 flex items-center justify-center">
              <Search className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-medium">未找到匹配的路线</p>
            <p className="text-xs text-muted-foreground mt-1">尝试其他关键词或筛选条件</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4 rounded-full bg-transparent touch-manipulation active:scale-95"
              onClick={() => {
                setSearchQuery("")
                setActiveFilter("全部")
              }}
            >
              清除筛选
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}

export const RoutesListPage = memo(RoutesListPageComponent)
