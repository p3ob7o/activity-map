"use client"
import { useState, useEffect } from "react"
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
import { StravaLogo } from "@/components/strava-logo"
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
  const { user, activities, loading, error, isAuthenticated, isDemoMode, refreshData, logout } = useStrava()
  const [selectedActivity, setSelectedActivity] = useState<StravaActivity | null>(null)
  const [filters, setFilters] = useState<ActivityFilters>(defaultFilters)
  const { filteredActivities, activeFilterCount } = useActivityFilters(activities, filters)
  const searchParams = useSearchParams()
  const [mounted, setMounted] = useState(false)

  // Trigger animations after hydration
  useEffect(() => {
    setMounted(true)
  }, [])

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
      <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
        {/* Animated background gradient */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-[#FC4C02]/5 via-transparent to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />
          <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-blue-500/5 via-transparent to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDuration: '5s', animationDelay: '1s' }} />
        </div>
        
        <Card className={`w-full max-w-md border-border bg-card/80 backdrop-blur-md transition-all duration-700 relative z-10 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}>
          <CardHeader className="text-center pb-2">
            <div className={`mx-auto mb-4 w-16 h-16 bg-primary rounded-full flex items-center justify-center transition-all duration-500 delay-200 ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
              <Bike className="w-8 h-8 text-primary-foreground" />
            </div>
            <CardTitle className={`font-serif text-3xl font-normal transition-all duration-500 delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>Strava Rides</CardTitle>
            <CardDescription className={`text-muted-foreground transition-all duration-500 delay-400 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
              Visualize all your cycling adventures on one beautiful map
            </CardDescription>
          </CardHeader>
          <CardContent className={`space-y-5 transition-all duration-500 delay-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
            {/* Feature highlights */}
            <div className="grid grid-cols-3 gap-3 py-2">
              <div className="text-center group">
                <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-secondary/80 flex items-center justify-center group-hover:bg-[#FC4C02]/10 transition-colors">
                  <MapPin className="w-5 h-5 text-muted-foreground group-hover:text-[#FC4C02] transition-colors" />
                </div>
                <p className="text-[11px] text-muted-foreground leading-tight">All routes<br/>one map</p>
              </div>
              <div className="text-center group">
                <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-secondary/80 flex items-center justify-center group-hover:bg-[#FC4C02]/10 transition-colors">
                  <Activity className="w-5 h-5 text-muted-foreground group-hover:text-[#FC4C02] transition-colors" />
                </div>
                <p className="text-[11px] text-muted-foreground leading-tight">Filter by<br/>stats</p>
              </div>
              <div className="text-center group">
                <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-secondary/80 flex items-center justify-center group-hover:bg-[#FC4C02]/10 transition-colors">
                  <Mountain className="w-5 h-5 text-muted-foreground group-hover:text-[#FC4C02] transition-colors" />
                </div>
                <p className="text-[11px] text-muted-foreground leading-tight">Track<br/>elevation</p>
              </div>
            </div>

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
            <Button 
              onClick={handleStravaAuth} 
              className="w-full bg-[#FC4C02] hover:bg-[#E04402] text-white font-medium h-12 text-base gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <StravaLogo className="w-5 h-5" />
              Connect with Strava
            </Button>
            <p className="text-[10px] text-muted-foreground text-center">
              Powered by Strava. We only read your activity data — nothing is stored.
            </p>
            <div className="flex justify-center">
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

        {/* Demo Mode Banner */}
        {isDemoMode && (
          <div className="animate-slide-up delay-100 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 rounded-full border border-amber-500/30 bg-amber-500/20 flex items-center justify-center text-amber-500">
                <Zap className="w-3 h-3" />
              </div>
              <p className="text-sm text-amber-200">Demo Mode — Viewing sample data. <a href="/" className="underline hover:text-amber-100">Connect your Strava</a> to see your rides.</p>
            </div>
          </div>
        )}

        {/* Success Notification Banner */}
        {successMessage === "connected" && !isDemoMode && (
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
