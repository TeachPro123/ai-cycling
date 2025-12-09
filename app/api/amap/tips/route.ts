// 高德地图输入提示 API 代理
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const keywords = searchParams.get("keywords") || ""
  const city = searchParams.get("city") || "北京"

  const key = process.env.AMAP_WEB_KEY

  if (!key) {
    return NextResponse.json({
      status: "0",
      info: "API Key 未配置",
      tips: [],
    })
  }

  try {
    const url = `https://restapi.amap.com/v3/assistant/inputtips?keywords=${encodeURIComponent(keywords)}&city=${encodeURIComponent(city)}&datatype=all&key=${key}`

    const response = await fetch(url, { next: { revalidate: 60 } })
    const data = await response.json()

    return NextResponse.json(data)
  } catch (error) {
    console.error("[Amap Tips API Error]:", error)
    return NextResponse.json({
      status: "0",
      info: "请求失败",
      tips: [],
    })
  }
}
