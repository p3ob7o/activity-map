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
import { Bike, MapPin, Activity, Clock, Mountain, RefreshCw, LogOut, AlertCircle, CheckCircle, Zap } from "lucide-react"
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
    return (meters / 1000).toFixed(1)
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return { hours, minutes }
  }

  const formatElevation = (meters: number) => {
    return Math.round(meters)
  }

  const formatSpeed = (metersPerSecond: number) => {
    return (metersPerSecond * 3.6).toFixed(1)
  }

  // Show success/error messages from URL params
  const successMessage = searchParams.get("success")
  const errorMessage = searchParams.get("error")

  // Calculate totals
  const totalDistance = filteredActivities.reduce((sum, activity) => sum + activity.distance, 0)
  const totalTime = filteredActivities.reduce((sum, activity) => sum + activity.moving_time, 0)
  const totalElevation = filteredActivities.reduce((sum, activity) => sum + activity.total_elevation_gain, 0)
  const avgSpeed = filteredActivities.length > 0
    ? filteredActivities.reduce((sum, activity) => sum + activity.average_speed, 0) / filteredActivities.length
    : 0
  const formattedTime = formatTime(totalTime)

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-border bg-card/50 backdrop-blur-sm animate-slide-up">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <Bike className="w-8 h-8 text-primary-foreground" />
            </div>
            <CardTitle className="font-serif text-3xl font-normal">Strava Rides</CardTitle>
            <CardDescription className="text-muted-foreground">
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
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      {/* Main Container */}
      <main className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-slide-up">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
              <button className="hover:text-foreground transition-colors">strava-ride-tracker</button>
              <span className="opacity-50">/</span>
              <span className="text-foreground">success=connected</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                <Bike className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-serif text-3xl md:text-5xl text-foreground font-normal tracking-normal">Strava Rides</h1>
                <p className="text-xs text-muted-foreground">Connected as {user?.firstname || "Cyclist"}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="h-8 px-3 rounded-md bg-secondary border border-border text-muted-foreground text-xs hover:bg-accent hover:text-foreground transition-all flex items-center gap-2">
              <Activity className="w-3.5 h-3.5" />
              <span>{filteredActivities.length}</span>
              {activeFilterCount > 0 && <span className="text-muted-foreground">/{activities.length}</span>}
            </Badge>
            <ThemeToggle />
            <Button 
              variant="ghost" 
              size="icon"
              onClick={refreshData} 
              disabled={loading} 
              className="h-8 w-8 rounded-md border border-transparent hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={logout} 
              className="h-8 w-8 rounded-md border border-transparent hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </header>

        {/* Success Notification Banner */}
        {successMessage === "connected" && (
          <div className="animate-slide-up delay-100 rounded-lg border border-border bg-card/50 p-4 flex items-center gap-3">
            <div className="h-5 w-5 rounded-full border border-green-500/30 bg-green-500/10 flex items-center justify-center text-green-500">
              <CheckCircle className="w-3 h-3" />
            </div>
            <p className="text-sm text-muted-foreground">Successfully connected to Strava! Your rides are now being loaded.</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <Alert variant="destructive" className="animate-slide-up delay-100">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Filters Section */}
        <div className="animate-slide-up delay-200">
          <ActivityFiltersComponent
            filters={filters}
            onFiltersChange={setFilters}
            onClearFilters={handleClearFilters}
            activeFilterCount={activeFilterCount}
          />
        </div>

        {/* Stats Grid */}
        <section className="animate-slide-up delay-300 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 px-2">
          {/* Distance */}
          <div className="group relative">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Distance</span>
              <MapPin className="w-4 h-4 text-muted-foreground group-hover:text-blue-500 transition-colors" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-serif text-2xl md:text-3xl text-foreground font-normal">{formatDistance(totalDistance)}</span>
              <span className="text-sm text-muted-foreground font-medium">km</span>
            </div>
          </div>

          {/* Time */}
          <div className="group relative">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Time</span>
              <Clock className="w-4 h-4 text-muted-foreground group-hover:text-blue-500 transition-colors" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-serif text-2xl md:text-3xl text-foreground font-normal">{formattedTime.hours}h</span>
              <span className="font-serif text-2xl md:text-3xl text-foreground font-normal">{formattedTime.minutes}m</span>
            </div>
          </div>

          {/* Elevation */}
          <div className="group relative">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Elevation</span>
              <Mountain className="w-4 h-4 text-muted-foreground group-hover:text-blue-500 transition-colors" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-serif text-2xl md:text-3xl text-foreground font-normal">{formatElevation(totalElevation)}</span>
              <span className="text-sm text-muted-foreground font-medium">m</span>
            </div>
          </div>

          {/* Avg Speed */}
          <div className="group relative">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Avg Speed</span>
              <Zap className="w-4 h-4 text-muted-foreground group-hover:text-blue-500 transition-colors" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-serif text-2xl md:text-3xl text-foreground font-normal">{formatSpeed(avgSpeed)}</span>
              <span className="text-sm text-muted-foreground font-medium">km/h</span>
            </div>
          </div>
        </section>

        {/* Map Section */}
        <div className="animate-slide-up delay-400">
          <InteractiveMap
            activities={filteredActivities}
            selectedActivity={selectedActivity}
            onActivitySelect={setSelectedActivity}
          />
        </div>

        {/* Activity List - Hidden on larger screens as map shows activities */}
        <div className="animate-slide-up delay-500 xl:hidden">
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
      </main>
    </div>
  )
}
