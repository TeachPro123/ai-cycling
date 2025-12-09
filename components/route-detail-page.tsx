"use client"

import { useState } from "react"
import { ArrowLeft, Share2, Heart, Clock, MapPin, Gauge, Sun, Moon, Play, ChevronRight, Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface RouteDetailPageProps {
  routeId: string
  onBack: () => void
  onStartNavigation: () => void
}

const routeData: Record<
  string,
  {
    title: string
    description: string
    duration: string
    distance: string
    difficulty: string
    bestTime: string
    coverImage: string
    landmarks: Array<{
      id: number
      name: string
      description: string
      image: string
      hasAudio?: boolean
    }>
  }
> = {
  cultural: {
    title: "文艺博览线",
    description: "穿越历史与现代的文化之旅",
    duration: "2小时15分",
    distance: "8.6公里",
    difficulty: "中等",
    bestTime: "清晨/傍晚",
    coverImage: "/beijing-cultural-route-map-cycling-forbidden-city-.jpg",
    landmarks: [
      {
        id: 1,
        name: "故宫博物院",
        description: "世界文化遗产，明清两代皇家宫殿",
        image: "/forbidden-city-beijing-palace-museum.jpg",
        hasAudio: true,
      },
      {
        id: 2,
        name: "国家大剧院",
        description: "现代建筑艺术杰作，水上明珠",
        image: "/national-centre-performing-arts-beijing.jpg",
        hasAudio: true,
      },
      {
        id: 3,
        name: "798艺术区",
        description: "当代艺术聚集地，创意无限",
        image: "/798-art-district-beijing-graffiti-gallery.jpg",
        hasAudio: true,
      },
    ],
  },
  shops: {
    title: "宝藏小店线",
    description: "探索胡同深处的创意天地",
    duration: "1小时45分",
    distance: "5.2公里",
    difficulty: "简单",
    bestTime: "下午",
    coverImage: "/beijing-hutong-shop-route-cycling-map-nanluoguxian.jpg",
    landmarks: [
      {
        id: 1,
        name: "南锣鼓巷",
        description: "最具特色的胡同商业街",
        image: "/nanluoguxiang-beijing-hutong-shops.jpg",
        hasAudio: true,
      },
      { id: 2, name: "五道营胡同", description: "文艺小店聚集地", image: "/wudaoying-hutong-beijing-cafe.jpg", hasAudio: true },
    ],
  },
  nature: {
    title: "滨水绿道线",
    description: "沿河骑行，享受自然风光",
    duration: "1小时30分",
    distance: "6.8公里",
    difficulty: "简单",
    bestTime: "全天",
    coverImage: "/riverside-cycling-greenway-path-nature-beijing.jpg",
    landmarks: [
      { id: 1, name: "亮马河", description: "城市绿色走廊", image: "/liangma-river-beijing-greenway-cycling.jpg", hasAudio: true },
    ],
  },
  architecture: {
    title: "现代建筑线",
    description: "打卡现代都市建筑地标",
    duration: "2小时",
    distance: "7.5公里",
    difficulty: "中等",
    bestTime: "全天",
    coverImage: "/modern-architecture-beijing-cbd-cycling-route-aeri.jpg",
    landmarks: [
      {
        id: 1,
        name: "国贸CBD",
        description: "北京最繁华的商业中心",
        image: "/beijing-cbd-skyscrapers-modern.jpg",
        hasAudio: true,
      },
      {
        id: 2,
        name: "望京SOHO",
        description: "扎哈·哈迪德设计的地标建筑",
        image: "/wangjing-soho-beijing-architecture.jpg",
        hasAudio: true,
      },
    ],
  },
}

export function RouteDetailPage({ routeId, onBack, onStartNavigation }: RouteDetailPageProps) {
  const [isDaytime, setIsDaytime] = useState(true)
  const [isLiked, setIsLiked] = useState(false)

  const route = routeData[routeId] || routeData.cultural

  const stats = [
    { icon: Clock, label: "预估时间", value: route.duration },
    { icon: MapPin, label: "骑行距离", value: route.distance },
    { icon: Gauge, label: "难度等级", value: route.difficulty },
    { icon: Sun, label: "最佳时段", value: route.bestTime },
  ]

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 px-4 pt-4 flex items-center justify-between">
        <Button
          variant="secondary"
          size="icon"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-card/80 backdrop-blur-md shadow-lg hover:bg-card"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="icon"
            onClick={() => setIsLiked(!isLiked)}
            className={`w-10 h-10 rounded-full backdrop-blur-md shadow-lg ${
              isLiked ? "bg-rose-500 hover:bg-rose-600 text-white" : "bg-card/80 hover:bg-card"
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="w-10 h-10 rounded-full bg-card/80 backdrop-blur-md shadow-lg hover:bg-card"
          >
            <Share2 className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Cover Image */}
      <div className="h-56 relative">
        <img src={route.coverImage || "/placeholder.svg"} alt={route.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>

      {/* Content */}
      <main className="flex-1 overflow-y-auto hide-scrollbar -mt-8 relative z-10">
        <div className="bg-background rounded-t-3xl px-5 pt-6 pb-4 space-y-5">
          {/* Title */}
          <div>
            <h1 className="text-2xl font-bold text-foreground">{route.title}</h1>
            <p className="text-muted-foreground mt-1">{route.description}</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="bg-muted/50 rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Icon className="w-4 h-4" />
                    <span className="text-xs">{stat.label}</span>
                  </div>
                  <p className="font-semibold text-foreground">{stat.value}</p>
                </div>
              )
            })}
          </div>

          {/* Landmarks */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-foreground">途经文化地标</h2>
              <span className="text-xs text-muted-foreground">{route.landmarks.length} 个景点</span>
            </div>
            <div className="space-y-3">
              {route.landmarks.map((landmark, index) => (
                <div
                  key={landmark.id}
                  className="flex items-center gap-4 p-3 rounded-2xl bg-muted/30 hover:bg-muted/50 transition-colors group cursor-pointer"
                >
                  <div className="relative">
                    <div className="w-16 h-16 rounded-xl overflow-hidden">
                      <img
                        src={landmark.image || "/placeholder.svg"}
                        alt={landmark.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
                        {landmark.name}
                      </h3>
                      {landmark.hasAudio && <Volume2 className="w-3.5 h-3.5 text-primary" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{landmark.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              ))}
            </div>
          </section>

          {/* 3D Preview */}
          <section className="rounded-2xl overflow-hidden bg-gradient-to-br from-primary/10 to-accent/10 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground">3D 路线预览</h3>
              <div className="flex bg-card rounded-full p-0.5 shadow-sm">
                <button
                  onClick={() => setIsDaytime(true)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                    isDaytime ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                  }`}
                >
                  <Sun className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setIsDaytime(false)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                    !isDaytime ? "bg-foreground text-background" : "text-muted-foreground"
                  }`}
                >
                  <Moon className="w-3 h-3" />
                </button>
              </div>
            </div>
            <div className="h-32 rounded-xl overflow-hidden bg-muted relative">
              <img
                src={
                  isDaytime
                    ? "/placeholder.svg?height=160&width=400&query=3D cycling route preview daytime sunny tree lined path"
                    : "/placeholder.svg?height=160&width=400&query=3D cycling route preview night city lights urban"
                }
                alt="3D预览"
                className="w-full h-full object-cover"
              />
              <button className="absolute inset-0 flex items-center justify-center bg-foreground/20 hover:bg-foreground/30 transition-colors group">
                <div className="w-12 h-12 rounded-full bg-card/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 text-primary fill-primary ml-0.5" />
                </div>
              </button>
            </div>
          </section>

          <section className="rounded-2xl bg-gradient-to-r from-violet-500/10 to-indigo-500/10 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
                <Volume2 className="w-5 h-5 text-violet-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground text-sm">沉浸式文化讲解</h3>
                <p className="text-xs text-muted-foreground mt-0.5">骑行途中自动播放景点历史故事</p>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Start Button */}
      <div className="p-5 pt-2 bg-background">
        <Button
          onClick={onStartNavigation}
          className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base shadow-lg shadow-primary/25"
        >
          <Play className="w-5 h-5 mr-2 fill-current" />
          开始骑行导航
        </Button>
      </div>
    </div>
  )
}
