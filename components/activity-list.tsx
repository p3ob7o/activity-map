"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bike, ChevronLeft, ChevronRight } from "lucide-react"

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
    <Card>
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl">
          {activeFilterCount > 0 ? "Filtered Rides" : "Recent Rides"}
        </CardTitle>
        <CardDescription className="text-sm">
          {activeFilterCount > 0
            ? `Showing ${activities.length} rides matching your filters`
            : "Your latest cycling activities"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading rides...</p>
          </div>
        ) : activities.length > 0 ? (
          <div className="space-y-4">
            <div className="space-y-3">
              {currentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className={`flex items-center justify-between p-2 border rounded-md hover:bg-muted/50 transition-colors cursor-pointer text-xs ${
                    selectedActivity?.id === activity.id ? "bg-muted border-primary" : ""
                  }`}
                  onClick={() => onActivitySelect?.(activity)}
                >
                  <div className="flex-1 min-w-0 pr-3">
                    <h3 className="font-medium truncate text-xs">{activity.name}</h3>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(activity.start_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex gap-3 text-[10px] flex-shrink-0">
                    <div className="text-center min-w-[35px]">
                      <div className="font-medium">{formatDistance(activity.distance)}</div>
                    </div>
                    <div className="text-center min-w-[30px]">
                      <div className="font-medium">{formatTime(activity.moving_time)}</div>
                    </div>
                    <div className="text-center min-w-[30px]">
                      <div className="font-medium">{formatElevation(activity.total_elevation_gain)}</div>
                    </div>
                    <div className="text-center min-w-[35px]">
                      <div className="font-medium">{formatSpeed(activity.average_speed)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="text-sm text-muted-foreground">
                  Showing {startIndex + 1}-{Math.min(endIndex, activities.length)} of {activities.length} rides
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="bg-transparent"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-sm font-medium">
                    {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="bg-transparent"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : activeFilterCount > 0 ? (
          <div className="text-center py-8">
            <Bike className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">No rides match your current filters</p>
            <Button onClick={onClearFilters} variant="outline" className="mt-4 bg-transparent">
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="text-center py-8">
            <Bike className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">No bike rides found</p>
            <Button onClick={onRefreshData} variant="outline" className="mt-4 bg-transparent">
              Refresh Data
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
