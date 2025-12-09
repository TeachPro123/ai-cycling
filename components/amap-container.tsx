"use client"

import { useEffect, useRef, useState, useCallback, memo } from "react"
import { Loader2, MapPin, Navigation2 } from "lucide-react"
import { BEIJING_CENTER, type AmapPOI, parseLocation } from "@/lib/amap"

// 声明高德地图全局类型
declare global {
  interface Window {
    AMap: any
    _AMapSecurityConfig: {
      securityJsCode: string
    }
  }
}

interface AmapContainerProps {
  onMapReady?: (map: any) => void
  pois?: AmapPOI[]
  selectedLocation?: [number, number] | null
  onPoiClick?: (poi: AmapPOI) => void
  className?: string
}

// 地图容器组件
function AmapContainerComponent({
  onMapReady,
  pois = [],
  selectedLocation,
  onPoiClick,
  className = "",
}: AmapContainerProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mapConfig, setMapConfig] = useState<{ key: string; securityJsCode: string; configured: boolean } | null>(null)

  // 获取地图配置
  useEffect(() => {
    fetch("/api/amap/config")
      .then((res) => res.json())
      .then((data) => {
        setMapConfig(data)
        if (!data.configured) {
          setError("请配置高德地图 API Key")
          setIsLoading(false)
        }
      })
      .catch(() => {
        setError("获取地图配置失败")
        setIsLoading(false)
      })
  }, [])

  // 加载高德地图 SDK
  useEffect(() => {
    if (!mapConfig?.configured || !mapRef.current) return

    // 设置安全密钥
    if (mapConfig.securityJsCode) {
      window._AMapSecurityConfig = {
        securityJsCode: mapConfig.securityJsCode,
      }
    }

    // 检查是否已加载
    if (window.AMap && mapInstanceRef.current) {
      setIsLoading(false)
      return
    }

    // 动态加载 SDK
    const script = document.createElement("script")
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${mapConfig.key}`
    script.async = true

    script.onload = () => {
      initMap()
    }

    script.onerror = () => {
      setError("地图加载失败")
      setIsLoading(false)
    }

    document.head.appendChild(script)

    return () => {
      // 清理地图实例
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy()
        mapInstanceRef.current = null
      }
    }
  }, [mapConfig])

  // 初始化地图
  const initMap = useCallback(() => {
    if (!mapRef.current || !window.AMap) return

    try {
      const map = new window.AMap.Map(mapRef.current, {
        zoom: 12,
        center: BEIJING_CENTER,
        mapStyle: "amap://styles/fresh",
        resizeEnable: true,
        touchZoom: true,
        scrollWheel: true,
      })

      mapInstanceRef.current = map

      // 添加控件
      window.AMap.plugin(["AMap.Scale", "AMap.Geolocation"], () => {
        map.addControl(new window.AMap.Scale())
      })

      map.on("complete", () => {
        setIsLoading(false)
        onMapReady?.(map)
      })
    } catch (err) {
      console.error("[Amap Init Error]:", err)
      setError("地图初始化失败")
      setIsLoading(false)
    }
  }, [onMapReady])

  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !window.AMap) return

    // 清除旧标记
    markersRef.current.forEach((marker) => {
      try {
        marker.setMap(null)
      } catch (e) {
        // 忽略清理错误
      }
    })
    markersRef.current = []

    // 如果没有 POI，直接返回
    if (!pois || pois.length === 0) return

    // 过滤出有效的 POI（必须有有效坐标）
    const validPois = pois.filter((poi) => {
      const location = parseLocation(poi.location)
      return location !== null
    })

    if (validPois.length === 0) return

    // 添加新标记
    const newMarkers: any[] = []
    const positions: [number, number][] = []

    validPois.forEach((poi, index) => {
      const location = parseLocation(poi.location)
      if (!location) return

      // 二次校验坐标有效性
      if (isNaN(location[0]) || isNaN(location[1])) return

      try {
        const marker = new window.AMap.Marker({
          position: new window.AMap.LngLat(location[0], location[1]),
          title: poi.name,
          content: `
            <div style="
              width: 32px;
              height: 32px;
              background: linear-gradient(135deg, #22c55e, #16a34a);
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: 12px;
              font-weight: bold;
              box-shadow: 0 2px 8px rgba(0,0,0,0.2);
              border: 2px solid white;
            ">${index + 1}</div>
          `,
          offset: new window.AMap.Pixel(-16, -16),
        })

        marker.on("click", () => {
          onPoiClick?.(poi)
        })

        marker.setMap(map)
        newMarkers.push(marker)
        positions.push(location)
      } catch (e) {
        console.error("[Amap Marker Error]:", e)
      }
    })

    markersRef.current = newMarkers

    // 自适应显示所有标记（只有多个有效位置时才调整视野）
    if (positions.length > 1) {
      try {
        map.setFitView(newMarkers, false, [60, 60, 60, 60])
      } catch (e) {
        console.error("[Amap FitView Error]:", e)
      }
    } else if (positions.length === 1) {
      // 只有一个点时，直接定位到该点
      try {
        map.setZoomAndCenter(15, new window.AMap.LngLat(positions[0][0], positions[0][1]))
      } catch (e) {
        console.error("[Amap SetCenter Error]:", e)
      }
    }
  }, [pois, onPoiClick])

  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !window.AMap) return
    if (!selectedLocation || selectedLocation.length !== 2) return
    if (isNaN(selectedLocation[0]) || isNaN(selectedLocation[1])) return

    try {
      const lngLat = new window.AMap.LngLat(selectedLocation[0], selectedLocation[1])
      map.setZoomAndCenter(15, lngLat)

      // 添加临时标记
      const marker = new window.AMap.Marker({
        position: lngLat,
        animation: "AMAP_ANIMATION_DROP",
      })
      marker.setMap(map)

      // 3秒后移除
      setTimeout(() => {
        try {
          marker.setMap(null)
        } catch (e) {
          // 忽略清理错误
        }
      }, 3000)
    } catch (e) {
      console.error("[Amap Location Error]:", e)
    }
  }, [selectedLocation])

  // 显示提示界面（未配置 API Key 时）
  if (!mapConfig?.configured && !isLoading) {
    return (
      <div className={`relative rounded-2xl overflow-hidden bg-muted ${className}`}>
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
          <MapPin className="w-10 h-10 text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground mb-1">地图未配置</p>
          <p className="text-xs text-muted-foreground mb-3">请在环境变量中配置高德地图 API Key</p>
          <div className="text-xs text-muted-foreground bg-muted-foreground/10 rounded-lg p-3 font-mono">
            <p>AMAP_JS_KEY=你的JS API Key</p>
            <p>AMAP_WEB_KEY=你的Web服务Key</p>
            <p>AMAP_SECURITY_JS_CODE=安全密钥</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative rounded-2xl overflow-hidden ${className}`}>
      {/* 地图容器 */}
      <div ref={mapRef} className="w-full h-full" />

      {/* 加载状态 */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <span className="text-sm text-muted-foreground">地图加载中...</span>
          </div>
        </div>
      )}

      {/* 错误状态 */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <div className="flex flex-col items-center gap-2 text-center p-4">
            <MapPin className="w-8 h-8 text-destructive" />
            <span className="text-sm text-destructive">{error}</span>
          </div>
        </div>
      )}

      {/* 定位按钮 */}
      {!isLoading && !error && (
        <button
          onClick={() => {
            const map = mapInstanceRef.current
            if (map && window.AMap) {
              try {
                map.setZoomAndCenter(12, new window.AMap.LngLat(BEIJING_CENTER[0], BEIJING_CENTER[1]))
              } catch (e) {
                console.error("[Amap Reset Error]:", e)
              }
            }
          }}
          className="absolute bottom-4 right-4 w-10 h-10 bg-card rounded-full shadow-lg flex items-center justify-center hover:bg-muted transition-colors"
          title="回到北京中心"
        >
          <Navigation2 className="w-5 h-5 text-primary" />
        </button>
      )}
    </div>
  )
}

export const AmapContainer = memo(AmapContainerComponent)
