// 高德地图 API 配置路由 - 返回安全令牌用于前端 JS API
import { NextResponse } from "next/server"

export async function GET() {
  // 从环境变量获取高德地图密钥
  const key = process.env.AMAP_JS_KEY || ""
  const securityJsCode = process.env.AMAP_SECURITY_JS_CODE || ""

  // 仅返回必要的配置信息
  return NextResponse.json({
    key,
    securityJsCode,
    // 提示用户配置 API Key
    configured: !!key,
  })
}
