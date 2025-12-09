// 高德地图相关类型定义和工具函数

export interface AmapTip {
  id: string
  name: string
  district: string
  address: string
  location: string // "lng,lat" 格式
  typecode: string
}

export interface AmapPOI {
  id: string
  name: string
  type: string
  typecode: string
  address: string
  location: string // "lng,lat" 格式
  tel: string
  distance: string
  photos?: { url: string }[]
}

export interface AmapSearchResult {
  status: string
  info: string
  count?: string
  pois: AmapPOI[]
}

export interface AmapTipsResult {
  status: string
  info: string
  count?: string
  tips: AmapTip[]
}

// 解析坐标字符串为数组 [lng, lat]
export function parseLocation(location: string): [number, number] | null {
  if (!location) return null
  const parts = location.split(",")
  if (parts.length !== 2) return null
  const lng = Number.parseFloat(parts[0])
  const lat = Number.parseFloat(parts[1])
  if (isNaN(lng) || isNaN(lat)) return null
  return [lng, lat]
}

// 北京市中心坐标
export const BEIJING_CENTER: [number, number] = [116.397428, 39.90923]

// 预设路线数据（用于搜索匹配）
export const presetRoutes = [
  {
    id: "cultural",
    name: "文艺博览线",
    keywords: ["文艺", "博览", "文化", "艺术", "博物馆", "故宫", "798"],
    category: "文化",
  },
  {
    id: "shops",
    name: "宝藏小店线",
    keywords: ["宝藏", "小店", "胡同", "咖啡", "创意", "美食"],
    category: "美食",
  },
  {
    id: "nature",
    name: "滨水绿道线",
    keywords: ["滨水", "绿道", "公园", "河", "自然", "骑行"],
    category: "自然",
  },
  {
    id: "architecture",
    name: "现代建筑线",
    keywords: ["现代", "建筑", "CBD", "SOHO", "地标"],
    category: "建筑",
  },
]

// 根据关键词匹配预设路线
export function matchPresetRoutes(keyword: string): typeof presetRoutes {
  if (!keyword.trim()) return []
  const lowerKeyword = keyword.toLowerCase()
  return presetRoutes.filter(
    (route) =>
      route.name.toLowerCase().includes(lowerKeyword) ||
      route.keywords.some((k) => k.toLowerCase().includes(lowerKeyword)),
  )
}
