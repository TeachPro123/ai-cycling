// 高德地图周边搜索 API 代理
import { type NextRequest, NextResponse } from "next/server"

// POI 类型映射
const categoryTypeMap: Record<string, string> = {
  文化: "科教文化服务|风景名胜|博物馆|展览馆|图书馆|美术馆|剧院|文化宫",
  美食: "餐饮服务|咖啡厅|茶馆|甜品店|面包店",
  自然: "公园广场|风景名胜|旅游景点|自然保护区",
  建筑: "商务住宅|地标建筑|著名建筑|现代建筑",
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const category = searchParams.get("category") || "文化"
  const location = searchParams.get("location") || "116.397428,39.90923" // 默认北京天安门
  const radius = searchParams.get("radius") || "5000" // 默认5公里
  const page = searchParams.get("page") || "1"

  const key = process.env.AMAP_WEB_KEY

  if (!key) {
    return NextResponse.json({
      status: "0",
      info: "API Key 未配置",
      pois: [],
    })
  }

  try {
    const types = categoryTypeMap[category] || categoryTypeMap["文化"]
    const url = `https://restapi.amap.com/v3/place/around?location=${location}&types=${encodeURIComponent(types)}&radius=${radius}&offset=20&page=${page}&key=${key}`

    const response = await fetch(url, { next: { revalidate: 300 } })
    const data = await response.json()

    return NextResponse.json(data)
  } catch (error) {
    console.error("[Amap Search API Error]:", error)
    return NextResponse.json({
      status: "0",
      info: "请求失败",
      pois: [],
    })
  }
}
