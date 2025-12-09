"use client"

import { useState, useEffect, useRef, useCallback, memo } from "react"
import { Search, X, MapPin, Route, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { matchPresetRoutes, type AmapTip } from "@/lib/amap"
import { useDebounce } from "@/hooks/use-debounce"
import { getCached, setCache } from "@/lib/cache"
import useSWR from "swr"

interface SearchSuggestion {
  type: "route" | "place"
  id: string
  name: string
  address?: string
  location?: string
  category?: string
}

interface SearchWithSuggestionsProps {
  onSelectRoute: (routeId: string) => void
  onSelectPlace: (location: [number, number], name: string) => void
  placeholder?: string
  className?: string
}

const cachedFetcher = async (url: string) => {
  const cacheKey = `tips:${url}`
  const cached = getCached<any>(cacheKey)
  if (cached) return cached

  const res = await fetch(url)
  const data = await res.json()
  setCache(cacheKey, data)
  return data
}

function SearchWithSuggestionsComponent({
  onSelectRoute,
  onSelectPlace,
  placeholder = "搜索目的地或路线",
  className = "",
}: SearchWithSuggestionsProps) {
  const [query, setQuery] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const debouncedQuery = useDebounce(query, 300)

  // 使用 SWR 获取输入提示（基于防抖后的查询）
  const { data: tipsData, isLoading } = useSWR(
    debouncedQuery.length >= 1 ? `/api/amap/tips?keywords=${encodeURIComponent(debouncedQuery)}&city=北京` : null,
    cachedFetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 5000, // 5秒内相同请求不重复发起
      keepPreviousData: true,
    },
  )

  // 合并搜索结果：预设路线 + 高德地点
  const suggestions: SearchSuggestion[] = (() => {
    const results: SearchSuggestion[] = []

    // 匹配预设路线
    const matchedRoutes = matchPresetRoutes(debouncedQuery)
    matchedRoutes.forEach((route) => {
      results.push({
        type: "route",
        id: route.id,
        name: route.name,
        category: route.category,
      })
    })

    // 添加高德地点
    if (tipsData?.tips) {
      tipsData.tips.slice(0, 5).forEach((tip: AmapTip) => {
        if (tip.location) {
          results.push({
            type: "place",
            id: tip.id,
            name: tip.name,
            address: tip.district + tip.address,
            location: tip.location,
          })
        }
      })
    }

    return results
  })()

  // 点击外部关闭建议列表
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("touchstart", handleClickOutside, { passive: true })
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("touchstart", handleClickOutside)
    }
  }, [])

  // 处理选择
  const handleSelect = useCallback(
    (suggestion: SearchSuggestion) => {
      if (suggestion.type === "route") {
        onSelectRoute(suggestion.id)
      } else if (suggestion.location) {
        const parts = suggestion.location.split(",")
        const lng = Number.parseFloat(parts[0])
        const lat = Number.parseFloat(parts[1])
        if (!isNaN(lng) && !isNaN(lat)) {
          onSelectPlace([lng, lat], suggestion.name)
        }
      }
      setQuery(suggestion.name)
      setShowSuggestions(false)
    },
    [onSelectRoute, onSelectPlace],
  )

  // 清空搜索
  const handleClear = useCallback(() => {
    setQuery("")
    setShowSuggestions(false)
    inputRef.current?.focus()
  }, [])

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setShowSuggestions(true)
          }}
          onFocus={() => {
            setIsFocused(true)
            if (query.length > 0) setShowSuggestions(true)
          }}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="search"
          className="pl-10 pr-10 h-12 rounded-2xl bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/50 touch-manipulation"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted-foreground/20 active:bg-muted-foreground/30 transition-colors touch-manipulation"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* 搜索建议下拉 */}
      {showSuggestions && query.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-card rounded-xl border border-border/50 shadow-lg overflow-hidden z-50 max-h-[300px] overflow-y-auto overscroll-contain">
          {isLoading && suggestions.length === 0 ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
            </div>
          ) : suggestions.length > 0 ? (
            <div className="py-2">
              {suggestions.map((suggestion, index) => (
                <button
                  key={`${suggestion.type}-${suggestion.id}-${index}`}
                  onClick={() => handleSelect(suggestion)}
                  className="w-full px-4 py-3 flex items-start gap-3 hover:bg-muted/50 active:bg-muted transition-colors text-left touch-manipulation"
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      suggestion.type === "route" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {suggestion.type === "route" ? <Route className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{suggestion.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {suggestion.type === "route" ? `预设路线 · ${suggestion.category}` : suggestion.address || "地点"}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="py-6 text-center text-sm text-muted-foreground">未找到相关结果</div>
          )}
        </div>
      )}
    </div>
  )
}

export const SearchWithSuggestions = memo(SearchWithSuggestionsComponent)
