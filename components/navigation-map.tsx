"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Loader2 } from "lucide-react"

// 声明高德地图全局类型
declare global {
  interface Window {
    AMap: any
    _AMapSecurityConfig: {
      securityJsCode: string
    }
  }
}

interface NavigationMapProps {
  origin: [number, number] // [lng, lat]
  destination: [number, number] // [lng, lat]
  onRouteReady?: (route: any) => void
  onNavigationInfoUpdate?: (info: NavigationInfo) => void
  currentPosition?: [number, number] | null
  isNavigating?: boolean
  className?: string
}

export interface NavigationInfo {
  currentSpeed: number // km/h
  elapsedTime: number // seconds
  remainingDistance: number // meters
  nextInstruction: string // 下一个转向提示
  totalDistance: number // meters
  totalTime: number // seconds
}

export function NavigationMap({
  origin,
  destination,
  onRouteReady,
  onNavigationInfoUpdate,
  currentPosition,
  isNavigating = false,
  className = "",
}: NavigationMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const routePolylineRef = useRef<any>(null)
  const currentMarkerRef = useRef<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mapConfig, setMapConfig] = useState<{ key: string; securityJsCode: string; configured: boolean } | null>(null)
  const routeDataRef = useRef<any>(null)
  const lastPositionRef = useRef<[number, number] | null>(null)
  const animationFrameRef = useRef<number | null>(null)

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
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [mapConfig])

  // 初始化地图
  const initMap = useCallback(() => {
    if (!mapRef.current || !window.AMap) return

    try {
      const map = new window.AMap.Map(mapRef.current, {
        zoom: 14,
        center: origin,
        mapStyle: "amap://styles/fresh",
        resizeEnable: true,
        touchZoom: true,
        scrollWheel: true,
        viewMode: "3D", // 3D视图
      })

      mapInstanceRef.current = map

      // 加载必要的插件
      window.AMap.plugin(
        ["AMap.Scale", "AMap.Geolocation", "AMap.Driving", "AMap.Riding", "AMap.Marker"],
        () => {
          map.addControl(new window.AMap.Scale())
          setIsLoading(false)
        }
      )
    } catch (err) {
      console.error("[Amap Init Error]:", err)
      setError("地图初始化失败")
      setIsLoading(false)
    }
  }, [origin])

  // 规划路线
  useEffect(() => {
    if (!mapInstanceRef.current || !window.AMap || isLoading) return

    const fetchRoute = async () => {
      try {
        const response = await fetch(
          `/api/amap/direction?origin=${origin[0]},${origin[1]}&destination=${destination[0]},${destination[1]}`
        )
        const data = await response.json()

        if (data.status === "1" && data.data?.paths?.[0]) {
          const path = data.data.paths[0]
          routeDataRef.current = path

          // 绘制路线
          drawRoute(path.steps || [])

          // 计算导航信息
          const totalDistance = path.distance || 0 // 米
          const totalTime = path.duration || 0 // 秒

          onRouteReady?.(path)
          onNavigationInfoUpdate?.({
            currentSpeed: 0,
            elapsedTime: 0,
            remainingDistance: totalDistance,
            nextInstruction: getNextInstruction(path.steps?.[0]),
            totalDistance,
            totalTime,
          })
        } else {
          setError("路线规划失败")
        }
      } catch (err) {
        console.error("[Route Planning Error]:", err)
        setError("路线规划失败")
      }
    }

    fetchRoute()
  }, [origin, destination, isLoading, onRouteReady, onNavigationInfoUpdate])

  // 绘制路线
  const drawRoute = useCallback((steps: any[]) => {
    if (!mapInstanceRef.current || !window.AMap) return

    // 清除旧路线
    if (routePolylineRef.current) {
      routePolylineRef.current.setMap(null)
    }

    // 收集所有路径点
    const path: [number, number][] = []
    steps.forEach((step) => {
      if (step.polyline) {
        const points = step.polyline.split(";")
        points.forEach((point: string) => {
          const [lng, lat] = point.split(",").map(Number.parseFloat)
          if (!isNaN(lng) && !isNaN(lat)) {
            path.push([lng, lat])
          }
        })
      }
    })

    if (path.length === 0) return

    // 创建折线
    routePolylineRef.current = new window.AMap.Polyline({
      path: path.map(([lng, lat]) => new window.AMap.LngLat(lng, lat)),
      strokeColor: "#3b82f6", // 蓝色
      strokeWeight: 6,
      strokeOpacity: 0.8,
      lineJoin: "round",
      lineCap: "round",
    })

    routePolylineRef.current.setMap(mapInstanceRef.current)

    // 调整视野以显示整条路线
    mapInstanceRef.current.setFitView([routePolylineRef.current], false, [60, 60, 60, 60])
  }, [])

  // 获取下一个转向提示
  const getNextInstruction = (step: any): string => {
    if (!step) return "请沿当前道路继续行驶"
    const instruction = step.instruction || ""
    // 简化提示文本
    if (instruction.includes("左转")) return "前方左转"
    if (instruction.includes("右转")) return "前方右转"
    if (instruction.includes("直行")) return "直行"
    if (instruction.includes("掉头")) return "前方掉头"
    return instruction.substring(0, 20) || "请沿当前道路继续行驶"
  }

  // 平滑相机跟随
  const smoothCameraFollow = useCallback(
    (targetPosition: [number, number]) => {
      if (!mapInstanceRef.current || !isNavigating || !window.AMap) return

      const currentCenter = mapInstanceRef.current.getCenter()
      if (!currentCenter) return

      const currentLng = currentCenter.getLng()
      const currentLat = currentCenter.getLat()

      const targetLng = targetPosition[0]
      const targetLat = targetPosition[1]

      // 计算距离
      const distance = Math.sqrt(
        Math.pow(targetLng - currentLng, 2) + Math.pow(targetLat - currentLat, 2)
      )

      // 如果距离很小，直接设置并停止动画
      if (distance < 0.0001) {
        mapInstanceRef.current.setCenter(new window.AMap.LngLat(targetLng, targetLat))
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current)
          animationFrameRef.current = null
        }
        return
      }

      // 平滑插值
      const lerp = (start: number, end: number, factor: number) => start + (end - start) * factor
      const factor = Math.min(0.2, Math.max(0.05, distance * 50)) // 动态调整插值因子

      const newLng = lerp(currentLng, targetLng, factor)
      const newLat = lerp(currentLat, targetLat, factor)

      mapInstanceRef.current.setCenter(new window.AMap.LngLat(newLng, newLat))

      // 使用 requestAnimationFrame 实现平滑动画
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }

      animationFrameRef.current = requestAnimationFrame(() => {
        smoothCameraFollow(targetPosition)
      })
    },
    [isNavigating]
  )

  // 更新当前位置标记和相机跟随
  useEffect(() => {
    if (!mapInstanceRef.current || !window.AMap) return

    // 如果没有当前位置，使用起点
    const position = currentPosition || origin
    const [lng, lat] = position

    // 更新或创建当前位置标记
    if (!currentMarkerRef.current) {
      currentMarkerRef.current = new window.AMap.Marker({
        position: new window.AMap.LngLat(lng, lat),
        icon: new window.AMap.Icon({
          size: new window.AMap.Size(32, 32),
          image: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiMyMkM1NUUiLz4KPHBhdGggZD0iTTE2IDhMMTYgMjQiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CjxwYXRoIGQ9Ik04IDE2TDI0IDE2IiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgo8L3N2Zz4K",
          imageSize: new window.AMap.Size(32, 32),
        }),
        zIndex: 1000,
      })
      currentMarkerRef.current.setMap(mapInstanceRef.current)
    } else {
      currentMarkerRef.current.setPosition(new window.AMap.LngLat(lng, lat))
    }

    // 计算导航信息
    if (routeDataRef.current && lastPositionRef.current) {
      const [lastLng, lastLat] = lastPositionRef.current
      const distance = calculateDistance([lastLng, lastLat], currentPosition)
      const timeDiff = 1 // 假设每秒更新一次

      // 计算速度 (m/s -> km/h)
      const speed = distance / timeDiff * 3.6

      // 计算剩余距离（简化：使用直线距离到终点）
      const remainingDistance = calculateDistance(position, destination)

      // 找到最近的路径点和下一个转向提示
      const nextStep = findNextStep(position, routeDataRef.current.steps || [])
      const nextInstruction = getNextInstruction(nextStep)

      onNavigationInfoUpdate?.({
        currentSpeed: Math.round(speed),
        elapsedTime: 0, // 由外部管理
        remainingDistance: Math.round(remainingDistance),
        nextInstruction,
        totalDistance: routeDataRef.current.distance || 0,
        totalTime: routeDataRef.current.duration || 0,
      })
    }

    // 平滑相机跟随
    if (isNavigating && currentPosition) {
      smoothCameraFollow(position)
    }

    if (currentPosition) {
      lastPositionRef.current = currentPosition
    }
  }, [currentPosition, origin, isNavigating, destination, smoothCameraFollow, onNavigationInfoUpdate])

  // 计算两点间距离（米）
  const calculateDistance = (pos1: [number, number], pos2: [number, number]): number => {
    const R = 6371000 // 地球半径（米）
    const dLat = ((pos2[1] - pos1[1]) * Math.PI) / 180
    const dLng = ((pos2[0] - pos1[0]) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((pos1[1] * Math.PI) / 180) *
        Math.cos((pos2[1] * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  // 找到下一个路径步骤
  const findNextStep = (currentPos: [number, number], steps: any[]): any => {
    let minDistance = Infinity
    let nextStep: any = null

    steps.forEach((step, index) => {
      if (step.polyline) {
        const points = step.polyline.split(";")
        points.forEach((point: string) => {
          const [lng, lat] = point.split(",").map(Number.parseFloat)
          if (!isNaN(lng) && !isNaN(lat)) {
            const distance = calculateDistance(currentPos, [lng, lat])
            if (distance < minDistance && index < steps.length - 1) {
              minDistance = distance
              nextStep = steps[index + 1]
            }
          }
        })
      }
    })

    return nextStep || steps[0]
  }

  if (!mapConfig?.configured && !isLoading) {
    return (
      <div className={`relative rounded-2xl overflow-hidden bg-muted ${className}`}>
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
          <Loader2 className="w-10 h-10 text-muted-foreground mb-3 animate-spin" />
          <p className="text-sm font-medium text-foreground mb-1">地图未配置</p>
          <p className="text-xs text-muted-foreground">请在环境变量中配置高德地图 API Key</p>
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
            <span className="text-sm text-destructive">{error}</span>
          </div>
        </div>
      )}
    </div>
  )
}
