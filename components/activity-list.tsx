"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Activity, ChevronLeft, ChevronRight } from "lucide-react"

interface StravaActivity {
  id: number
  name: string
  distance: number
  moving_time: number
  total_elevation_gain: number
  start_date: string
  start_latlng: [number, number] | null
  end_latlng: [number, number] | null
  map: {
    summary_polyline: string
  }
  type: string
  sport_type: string
  average_speed: number
  max_speed: number
}

interface ActivityListProps {
  activities: StravaActivity[]
  selectedActivity?: StravaActivity | null
  onActivitySelect?: (activity: StravaActivity) => void
  activeFilterCount: number
  onClearFilters: () => void
  onRefreshData: () => void
  loading: boolean
}

const ITEMS_PER_PAGE = 10

export function ActivityList({
  activities,
  selectedActivity,
  onActivitySelect,
  activeFilterCount,
  onClearFilters,
  onRefreshData,
  loading,
}: ActivityListProps) {
  const [currentPage, setCurrentPage] = useState(1)

  const totalPages = Math.ceil(activities.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const currentActivities = activities.slice(startIndex, endIndex)

  const formatDistance = (meters: number) => (meters / 1000).toFixed(1) + " km"
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}h ${minutes}m`
  }
  const formatElevation = (meters: number) => Math.round(meters) + " m"
  const formatSpeed = (metersPerSecond: number) => (metersPerSecond * 3.6).toFixed(1) + " km/h"

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  return (
    <section className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="p-6 border-b border-border">
        <h2 className="font-serif text-xl md:text-2xl text-foreground font-normal">
          {activeFilterCount > 0 ? "Filtered Activities" : "Recent Activities"}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {activeFilterCount > 0
            ? `Showing ${activities.length} activities matching your filters`
            : "Your latest activities"}
        </p>
      </div>
      
      <div className="p-6">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-muted-foreground text-sm">Loading activities...</p>
          </div>
        ) : activities.length > 0 ? (
          <div className="space-y-4">
            <div className="space-y-2">
              {currentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className={`flex items-center justify-between p-3 border border-border rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer ${
                    selectedActivity?.id === activity.id ? "bg-secondary border-blue-500/50" : ""
                  }`}
                  onClick={() => onActivitySelect?.(activity)}
                >
                  <div className="flex-1 min-w-0 pr-3">
                    <h3 className="font-medium text-sm text-foreground truncate">{activity.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {new Date(activity.start_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex gap-4 text-xs flex-shrink-0">
                    <div className="text-center min-w-[45px]">
                      <div className="font-serif text-sm text-foreground">{formatDistance(activity.distance)}</div>
                    </div>
                    <div className="text-center min-w-[40px]">
                      <div className="font-serif text-sm text-foreground">{formatTime(activity.moving_time)}</div>
                    </div>
                    <div className="text-center min-w-[35px] hidden sm:block">
                      <div className="font-serif text-sm text-foreground">{formatElevation(activity.total_elevation_gain)}</div>
                    </div>
                    <div className="text-center min-w-[45px] hidden md:block">
                      <div className="font-serif text-sm text-foreground">{formatSpeed(activity.average_speed)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <div className="text-xs text-muted-foreground">
                  Showing {startIndex + 1}-{Math.min(endIndex, activities.length)} of {activities.length}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="h-8 w-8 p-0 bg-secondary border-border text-foreground hover:bg-accent"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-xs font-medium text-muted-foreground">
                    {currentPage} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="h-8 w-8 p-0 bg-secondary border-border text-foreground hover:bg-accent"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : activeFilterCount > 0 ? (
          <div className="text-center py-8">
            <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">No activities match your current filters</p>
            <Button 
              onClick={onClearFilters} 
              variant="outline" 
              className="mt-4 bg-secondary border-border text-foreground hover:bg-accent"
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="text-center py-8">
            <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">No activities found</p>
            <Button 
              onClick={onRefreshData} 
              variant="outline" 
              className="mt-4 bg-secondary border-border text-foreground hover:bg-accent"
            >
              Refresh Data
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
