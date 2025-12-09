"use client"

import { useState, useCallback, useMemo, Suspense } from "react"
import { ExplorePage } from "@/components/explore-page"
import { RouteDetailPage } from "@/components/route-detail-page"
import { NavigationPage } from "@/components/navigation-page"
import { ProfilePage } from "@/components/profile-page"
import { RoutesListPage } from "@/components/routes-list-page"
import { AIAssistantPage } from "@/components/ai-assistant-page"
import { PanoramaViewerPage } from "@/components/panorama-viewer-page"
import { BottomNav } from "@/components/bottom-nav"
import { LoadingSpinner } from "@/components/loading-spinner"

export type PageType = "explore" | "routes" | "route-detail" | "navigation" | "profile" | "ai-assistant" | "panorama-viewer"

interface NavigationState {
  currentPage: PageType
  previousPage: PageType | null
  selectedRoute: string | null
  isNavigating: boolean
  initialFilter?: string
  panoramaIsDaytime?: boolean
}

export default function Home() {
  const [navState, setNavState] = useState<NavigationState>({
    currentPage: "explore",
    previousPage: null,
    selectedRoute: null,
    isNavigating: false,
    initialFilter: undefined,
  })

  const handleRouteSelect = useCallback((routeId: string) => {
    setNavState((prev) => ({
      ...prev,
      previousPage: prev.currentPage,
      selectedRoute: routeId,
      currentPage: "route-detail",
    }))
  }, [])

  const handleStartNavigation = useCallback(() => {
    setNavState((prev) => ({
      ...prev,
      isNavigating: true,
      currentPage: "navigation",
    }))
  }, [])

  const handleBackFromDetail = useCallback(() => {
    setNavState((prev) => ({
      ...prev,
      selectedRoute: null,
      currentPage: prev.previousPage || "routes",
      previousPage: null,
    }))
  }, [])

  const handleEndNavigation = useCallback(() => {
    setNavState((prev) => ({
      ...prev,
      isNavigating: false,
      selectedRoute: null,
      currentPage: "explore",
    }))
  }, [])

  const handleViewAllRoutes = useCallback((filter?: string) => {
    setNavState((prev) => ({
      ...prev,
      previousPage: prev.currentPage,
      currentPage: "routes",
      initialFilter: filter,
    }))
  }, [])

  const handlePageChange = useCallback((page: PageType) => {
    setNavState((prev) => {
      if (page === "explore") {
        return {
          ...prev,
          selectedRoute: null,
          currentPage: "explore",
          previousPage: null,
          initialFilter: undefined,
        }
      } else if (page === "routes") {
        return {
          ...prev,
          selectedRoute: null,
          currentPage: "routes",
          previousPage: prev.currentPage,
          initialFilter: undefined,
        }
      } else if (page === "navigation") {
        // 如果正在导航则显示导航页，否则显示AI助手
        return {
          ...prev,
          currentPage: prev.isNavigating ? "navigation" : "ai-assistant",
        }
      } else {
        return {
          ...prev,
          currentPage: page,
        }
      }
    })
  }, [])

  const handleOpenAIAssistant = useCallback(() => {
    setNavState((prev) => ({
      ...prev,
      previousPage: prev.currentPage,
      currentPage: "ai-assistant",
    }))
  }, [])

  const handleBackFromAI = useCallback(() => {
    setNavState((prev) => ({
      ...prev,
      currentPage: prev.previousPage || "explore",
      previousPage: null,
    }))
  }, [])

  const handleOpenPanoramaViewer = useCallback((isDaytime: boolean) => {
    setNavState((prev) => ({
      ...prev,
      previousPage: prev.currentPage,
      currentPage: "panorama-viewer",
      panoramaIsDaytime: isDaytime,
    }))
  }, [])

  const handleBackFromPanorama = useCallback(() => {
    setNavState((prev) => ({
      ...prev,
      currentPage: prev.previousPage || "explore",
      previousPage: null,
      panoramaIsDaytime: undefined,
    }))
  }, [])

  const renderedPage = useMemo(() => {
    const { currentPage, selectedRoute, isNavigating, initialFilter } = navState

    switch (currentPage) {
      case "explore":
        return (
          <ExplorePage
            onRouteSelect={handleRouteSelect}
            onOpenAIAssistant={handleOpenAIAssistant}
            onViewAllRoutes={handleViewAllRoutes}
            onOpenPanoramaViewer={handleOpenPanoramaViewer}
          />
        )
      case "routes":
        return <RoutesListPage onRouteSelect={handleRouteSelect} initialFilter={initialFilter} />
      case "route-detail":
        return selectedRoute ? (
          <RouteDetailPage
            routeId={selectedRoute}
            onBack={handleBackFromDetail}
            onStartNavigation={handleStartNavigation}
          />
        ) : (
          <RoutesListPage onRouteSelect={handleRouteSelect} />
        )
      case "navigation":
        return isNavigating ? (
          <NavigationPage onEndNavigation={handleEndNavigation} routeId={selectedRoute} />
        ) : (
          <AIAssistantPage onBack={handleBackFromAI} />
        )
      case "ai-assistant":
        return <AIAssistantPage onBack={handleBackFromAI} />
      case "profile":
        return <ProfilePage />
      case "panorama-viewer":
        return (
          <PanoramaViewerPage
            onBack={handleBackFromPanorama}
            initialIsDaytime={navState.panoramaIsDaytime ?? true}
          />
        )
      default:
        return (
          <ExplorePage
            onRouteSelect={handleRouteSelect}
            onOpenAIAssistant={handleOpenAIAssistant}
            onViewAllRoutes={handleViewAllRoutes}
            onOpenPanoramaViewer={handleOpenPanoramaViewer}
          />
        )
    }
  }, [
    navState,
    handleRouteSelect,
    handleOpenAIAssistant,
    handleViewAllRoutes,
    handleBackFromDetail,
    handleStartNavigation,
    handleEndNavigation,
    handleBackFromAI,
    handleBackFromPanorama,
    handleOpenPanoramaViewer,
  ])

  const { currentPage, isNavigating } = navState

  const showBottomNav =
    !(currentPage === "navigation" && isNavigating) &&
    currentPage !== "ai-assistant" &&
    currentPage !== "route-detail" &&
    currentPage !== "panorama-viewer"

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-[375px] h-[812px] bg-card rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-border/50">
        <div className="flex-1 overflow-hidden">
          <Suspense fallback={<LoadingSpinner />}>{renderedPage}</Suspense>
        </div>

        {showBottomNav && (
          <BottomNav
            currentPage={currentPage === "route-detail" ? "routes" : currentPage}
            onPageChange={handlePageChange}
            isNavigating={isNavigating}
          />
        )}
      </div>
    </div>
  )
}
