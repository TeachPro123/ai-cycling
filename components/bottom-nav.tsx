"use client"

import { Compass, Route, Bot, User } from "lucide-react"
import type { PageType } from "@/app/page"

interface BottomNavProps {
  currentPage: PageType
  onPageChange: (page: PageType) => void
  isNavigating?: boolean
}

export function BottomNav({ currentPage, onPageChange, isNavigating }: BottomNavProps) {
  const navItems = [
    { id: "explore" as PageType, label: "探索", icon: Compass },
    { id: "routes" as PageType, label: "路线", icon: Route },
    { id: "navigation" as PageType, label: "助手", icon: Bot },
    { id: "profile" as PageType, label: "我的", icon: User },
  ]

  return (
    <footer className="h-20 border-t border-border/50 bg-card/80 backdrop-blur-lg flex items-center justify-around px-2">
      {navItems.map((item) => {
        const Icon = item.icon
        const isActive =
          currentPage === item.id ||
          (item.id === "routes" && currentPage === "route-detail") ||
          (item.id === "navigation" && currentPage === "ai-assistant")
        return (
          <button
            key={item.id}
            onClick={() => onPageChange(item.id)}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-300 ${
              isActive ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? "scale-110" : ""} transition-transform`} />
            <span className="text-xs font-medium">{item.label}</span>
          </button>
        )
      })}
    </footer>
  )
}
