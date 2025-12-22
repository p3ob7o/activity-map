"use client"
import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { InteractiveMap } from "@/components/interactive-map"
import { ActivityFiltersComponent, type ActivityFilters } from "@/components/activity-filters"
import { useActivityFilters } from "@/hooks/use-activity-filters"
import { ThemeToggle } from "@/components/theme-toggle"
import { Bike, MapPin, Activity, Clock, Mountain, RefreshCw, LogOut, AlertCircle, CheckCircle } from "lucide-react"
import { useStrava } from "@/hooks/use-strava"
import { ActivityList } from "@/components/activity-list"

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

const defaultFilters: ActivityFilters = {
  searchQuery: "",
  dateFrom: "",
  dateTo: "",
  minDistance: "",
  maxDistance: "",
  minElevation: "",
  maxElevation: "",
  minSpeed: "",
  maxSpeed: "",
}

export default function HomePage() {
  const { user, activities, loading, error, isAuthenticated, refreshData, logout } = useStrava()
  const [selectedActivity, setSelectedActivity] = useState<StravaActivity | null>(null)
  const [filters, setFilters] = useState<ActivityFilters>(defaultFilters)
  const { filteredActivities, activeFilterCount } = useActivityFilters(activities, filters)
  const searchParams = useSearchParams()

  const handleStravaAuth = () => {
    const clientId = process.env.NEXT_PUBLIC_STRAVA_CLIENT_ID
    const redirectUri = `${window.location.origin}/auth/callback`
    const scope = "read,activity:read_all"

    if (!clientId) {
      alert(
        "Strava Client ID is not configured. Please add NEXT_PUBLIC_STRAVA_CLIENT_ID to your environment variables.",
      )
      return
    }

    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${clientId}&response_type=code&redirect_uri=${redirectUri}&approval_prompt=force&scope=${scope}`
    window.location.href = authUrl
  }

  const handleClearFilters = () => {
    setFilters(defaultFilters)
    setSelectedActivity(null)
  }

  const formatDistance = (meters: number) => {
    return (meters / 1000).toFixed(1) + " km"
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}h ${minutes}m`
  }

  const formatElevation = (meters: number) => {
    return Math.round(meters) + " m"
  }

  const formatSpeed = (metersPerSecond: number) => {
    return (metersPerSecond * 3.6).toFixed(1) + " km/h"
  }

  // Show success/error messages from URL params
  const successMessage = searchParams.get("success")
  const errorMessage = searchParams.get("error")

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <Bike className="w-8 h-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">Strava Ride Tracker</CardTitle>
            <CardDescription>
              Connect your Strava account to visualize your bike rides on an interactive map
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {errorMessage && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {errorMessage === "auth_failed" && "Authentication failed. Please try again."}
                  {errorMessage === "token_exchange_failed" && "Failed to connect to Strava. Please try again."}
                  {!errorMessage.includes("auth_failed") && !errorMessage.includes("token_exchange_failed") && (
                    <div className="space-y-2">
                      <div>Connection blocked. Please check your Strava app configuration:</div>
                      <div className="text-xs bg-muted p-2 rounded font-mono">
                        Authorization Callback Domain:{" "}
                        <strong>preview-strava-bike-rides-map-kzmr0t9pmfsyvh7efm10.vusercontent.net</strong>
                      </div>
                      <div className="text-xs">
                        Visit{" "}
                        <a
                          href="https://developers.strava.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          developers.strava.com
                        </a>{" "}
                        to update your app settings.
                      </div>
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            )}
            <Button onClick={handleStravaAuth} className="w-full bg-[#FC4C02] hover:bg-[#E04402] text-white">
              Connect with Strava
            </Button>
            <div className="flex justify-center pt-2">
              <ThemeToggle />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-3 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-7 h-7 bg-primary rounded-md flex items-center justify-center flex-shrink-0">
                <Bike className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-sm font-semibold truncate">Strava Rides</h1>
                <p className="text-xs text-muted-foreground truncate">{user?.firstname || "Cyclist"}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Badge variant="secondary" className="gap-1 text-xs px-2 py-0.5 h-6">
                <Activity className="w-3 h-3" />
                {filteredActivities.length}
                {activeFilterCount > 0 && <span className="text-muted-foreground">/{activities.length}</span>}
              </Badge>
              <ThemeToggle />
              <Button variant="ghost" size="sm" onClick={refreshData} disabled={loading} className="gap-1 h-7 px-2">
                <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
              </Button>
              <Button variant="ghost" size="sm" onClick={logout} className="gap-1 h-7 px-2">
                <LogOut className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-3 py-3">
        {/* Success Message */}
        {successMessage === "connected" && (
          <Alert className="mb-4 sm:mb-6">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>Successfully connected to Strava! Your rides are now being loaded.</AlertDescription>
          </Alert>
        )}

        {/* Error Message */}
        {error && (
          <Alert variant="destructive" className="mb-4 sm:mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="mb-3">
          <ActivityFiltersComponent
            filters={filters}
            onFiltersChange={setFilters}
            onClearFilters={handleClearFilters}
            activeFilterCount={activeFilterCount}
          />
        </div>

        <div className="grid gap-2 grid-cols-4 mb-4">
          <Card className="border-0 bg-card/50">
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">Distance</span>
                <MapPin className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="text-lg font-bold text-foreground">
                {formatDistance(filteredActivities.reduce((sum, activity) => sum + activity.distance, 0))}
              </div>
              {activeFilterCount > 0 && (
                <p className="text-xs text-muted-foreground">
                  of {formatDistance(activities.reduce((sum, activity) => sum + activity.distance, 0))}
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 bg-card/50">
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">Time</span>
                <Clock className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="text-lg font-bold text-foreground">
                {formatTime(filteredActivities.reduce((sum, activity) => sum + activity.moving_time, 0))}
              </div>
              {activeFilterCount > 0 && (
                <p className="text-xs text-muted-foreground">
                  of {formatTime(activities.reduce((sum, activity) => sum + activity.moving_time, 0))}
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 bg-card/50">
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">Elevation</span>
                <Mountain className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="text-lg font-bold text-foreground">
                {formatElevation(filteredActivities.reduce((sum, activity) => sum + activity.total_elevation_gain, 0))}
              </div>
              {activeFilterCount > 0 && (
                <p className="text-xs text-muted-foreground">
                  of {formatElevation(activities.reduce((sum, activity) => sum + activity.total_elevation_gain, 0))}
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 bg-card/50">
            <CardContent className="p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">Avg Speed</span>
                <Activity className="h-3 w-3 text-muted-foreground" />
              </div>
              <div className="text-lg font-bold text-foreground">
                {filteredActivities.length > 0
                  ? formatSpeed(
                      filteredActivities.reduce((sum, activity) => sum + activity.average_speed, 0) /
                        filteredActivities.length,
                    )
                  : "0.0 km/h"}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 xl:grid-cols-[1fr,400px] h-[calc(100vh-280px)] min-h-[500px]">
          <div className="min-h-0">
            <InteractiveMap
              activities={filteredActivities}
              selectedActivity={selectedActivity}
              onActivitySelect={setSelectedActivity}
            />
          </div>
          <div className="min-h-0 xl:overflow-hidden">
            <ActivityList
              activities={filteredActivities}
              selectedActivity={selectedActivity}
              onActivitySelect={setSelectedActivity}
              activeFilterCount={activeFilterCount}
              onClearFilters={handleClearFilters}
              onRefreshData={refreshData}
              loading={loading}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
