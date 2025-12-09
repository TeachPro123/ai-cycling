"use client"

import { User, Heart, Clock, Settings, ChevronRight, MapPin, Trophy, Bike } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ProfilePage() {
  const stats = [
    { icon: Bike, label: "骑行次数", value: "28" },
    { icon: MapPin, label: "总里程", value: "156km" },
    { icon: Clock, label: "骑行时长", value: "24h" },
    { icon: Trophy, label: "成就", value: "12" },
  ]

  const menuItems = [
    { icon: Heart, label: "收藏路线", count: 8 },
    { icon: Clock, label: "历史记录", count: 28 },
    { icon: MapPin, label: "收藏景点", count: 15 },
    { icon: Settings, label: "偏好设置", count: null },
  ]

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <h1 className="text-xl font-bold text-foreground">我的</h1>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto hide-scrollbar px-5 pb-4 space-y-5">
        {/* Profile Card */}
        <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-accent/10 rounded-3xl p-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
              <User className="w-8 h-8 text-primary" />
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-foreground text-lg">骑行爱好者</h2>
              <p className="text-sm text-muted-foreground">探索城市的每一个角落</p>
            </div>
            <Button variant="secondary" size="sm" className="rounded-full">
              编辑
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-2 mt-5">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="text-center">
                  <div className="w-10 h-10 rounded-xl bg-card/80 flex items-center justify-center mx-auto mb-2">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <p className="font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Menu Items */}
        <div className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                className="w-full flex items-center gap-4 p-4 rounded-2xl bg-muted/50 hover:bg-muted transition-colors text-left group"
              >
                <div className="w-10 h-10 rounded-xl bg-card flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <span className="flex-1 font-medium text-foreground group-hover:text-primary transition-colors">
                  {item.label}
                </span>
                {item.count !== null && <span className="text-sm text-muted-foreground">{item.count}</span>}
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </button>
            )
          })}
        </div>

        {/* Recent Activity */}
        <section>
          <h3 className="font-semibold text-foreground mb-3">最近骑行</h3>
          <div className="space-y-3">
            {[
              { route: "文艺博览线", date: "今天 08:30", distance: "8.6km" },
              { route: "宝藏小店线", date: "昨天 16:00", distance: "5.2km" },
            ].map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/50">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Bike className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{activity.route}</p>
                  <p className="text-xs text-muted-foreground">{activity.date}</p>
                </div>
                <span className="text-sm font-medium text-primary">{activity.distance}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
