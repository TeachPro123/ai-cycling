// 高德地图路线规划 API 代理（骑行路线）
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const origin = searchParams.get("origin") // "lng,lat"
  const destination = searchParams.get("destination") // "lng,lat"

  const key = process.env.AMAP_WEB_KEY

  if (!key) {
    return NextResponse.json({
      status: "0",
      info: "API Key 未配置",
      route: null,
    })
  }

  if (!origin || !destination) {
    return NextResponse.json({
      status: "0",
      info: "缺少起点或终点参数",
      route: null,
    })
  }

  try {
    // 使用高德地图骑行路径规划API
    const url = `https://restapi.amap.com/v4/direction/bicycling?origin=${origin}&destination=${destination}&key=${key}`

    const response = await fetch(url, { next: { revalidate: 60 } })
    const data = await response.json()

    return NextResponse.json(data)
  } catch (error) {
    console.error("[Amap Direction API Error]:", error)
    return NextResponse.json({
      status: "0",
      info: "路线规划失败",
      route: null,
    })
  }
}
