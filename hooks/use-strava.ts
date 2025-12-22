"use client"

import { useState, useEffect, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import { stravaAPI } from "@/lib/strava-api"
import { demoUser, demoActivities } from "@/lib/demo-data"

interface StravaUser {
  id: number
  firstname: string
  lastname: string
  profile: string
  city: string
  state: string
  country: string
}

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

interface UseStravaReturn {
  user: StravaUser | null
  activities: StravaActivity[]
  loading: boolean
  error: string | null
  isAuthenticated: boolean
  isDemoMode: boolean
  refreshData: () => Promise<void>
  logout: () => void
}

export function useStrava(): UseStravaReturn {
  const searchParams = useSearchParams()
  const isDemoMode = searchParams.get("demo") === "true"
  
  const [user, setUser] = useState<StravaUser | null>(null)
  const [activities, setActivities] = useState<StravaActivity[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const checkAuthentication = useCallback(() => {
    // Demo mode is always "authenticated"
    if (isDemoMode) {
      setIsAuthenticated(true)
      return true
    }
    const authenticated = stravaAPI.isAuthenticated()
    setIsAuthenticated(authenticated)
    return authenticated
  }, [isDemoMode])

  const fetchUserData = useCallback(async () => {
    // Use demo data in demo mode
    if (isDemoMode) {
      setUser(demoUser as StravaUser)
      setError(null)
      return
    }
    
    try {
      const userData = await stravaAPI.getAthlete()
      setUser(userData)
      setError(null)
    } catch (err) {
      console.error("Error fetching user data:", err)
      setError("Failed to fetch user data")
      if (err instanceof Error && err.message.includes("401")) {
        setIsAuthenticated(false)
        stravaAPI.clearTokens()
      }
    }
  }, [isDemoMode])

  const fetchActivities = useCallback(async () => {
    setLoading(true)
    
    // Use demo data in demo mode
    if (isDemoMode) {
      // Simulate loading delay for realism
      await new Promise(resolve => setTimeout(resolve, 500))
      setActivities(demoActivities as StravaActivity[])
      setError(null)
      setLoading(false)
      return
    }
    
    try {
      const activitiesData = await stravaAPI.getActivities({ per_page: 50 })
      // Filter for bike rides only
      const bikeRides = activitiesData.filter((activity) => activity.type === "Ride" || activity.sport_type === "Ride")
      setActivities(bikeRides)
      setError(null)
    } catch (err) {
      console.error("Error fetching activities:", err)
      setError("Failed to fetch activities")
      if (err instanceof Error && err.message.includes("401")) {
        setIsAuthenticated(false)
        stravaAPI.clearTokens()
      }
    } finally {
      setLoading(false)
    }
  }, [isDemoMode])

  const refreshData = useCallback(async () => {
    if (!checkAuthentication()) return

    await Promise.all([fetchUserData(), fetchActivities()])
  }, [checkAuthentication, fetchUserData, fetchActivities])

  const logout = useCallback(() => {
    // In demo mode, just redirect to home without demo param
    if (isDemoMode) {
      window.location.href = "/"
      return
    }
    
    stravaAPI.clearTokens()
    setUser(null)
    setActivities([])
    setIsAuthenticated(false)
    setError(null)
  }, [isDemoMode])

  useEffect(() => {
    if (checkAuthentication()) {
      refreshData()
    }
  }, [checkAuthentication, refreshData])

  return {
    user,
    activities,
    loading,
    error,
    isAuthenticated,
    isDemoMode,
    refreshData,
    logout,
  }
}
