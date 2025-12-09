// 高德地图地理编码 API 代理
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const address = searchParams.get("address") || ""
  const city = searchParams.get("city") || "北京"

  const key = process.env.AMAP_WEB_KEY

  if (!key) {
    return NextResponse.json({
      status: "0",
      info: "API Key 未配置",
      geocodes: [],
    })
  }

  try {
    const url = `https://restapi.amap.com/v3/geocode/geo?address=${encodeURIComponent(address)}&city=${encodeURIComponent(city)}&key=${key}`

    const response = await fetch(url, { next: { revalidate: 300 } })
    const data = await response.json()

    return NextResponse.json(data)
  } catch (error) {
    console.error("[Amap Geocode API Error]:", error)
    return NextResponse.json({
      status: "0",
      info: "请求失败",
      geocodes: [],
    })
  }
}
