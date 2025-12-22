"use client"

import { useMemo } from "react"
import type { ActivityFilters } from "@/components/activity-filters"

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

export function useActivityFilters(activities: StravaActivity[], filters: ActivityFilters) {
  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      // Search query filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase()
        if (!activity.name.toLowerCase().includes(query)) {
          return false
        }
      }

      // Date range filter
      if (filters.dateFrom) {
        const activityDate = new Date(activity.start_date)
        const fromDate = new Date(filters.dateFrom)
        if (activityDate < fromDate) {
          return false
        }
      }

      if (filters.dateTo) {
        const activityDate = new Date(activity.start_date)
        const toDate = new Date(filters.dateTo)
        // Set to end of day for inclusive comparison
        toDate.setHours(23, 59, 59, 999)
        if (activityDate > toDate) {
          return false
        }
      }

      // Distance filter (convert meters to km)
      const distanceKm = activity.distance / 1000

      if (filters.minDistance) {
        const minDistance = Number.parseFloat(filters.minDistance)
        if (distanceKm < minDistance) {
          return false
        }
      }

      if (filters.maxDistance) {
        const maxDistance = Number.parseFloat(filters.maxDistance)
        if (distanceKm > maxDistance) {
          return false
        }
      }

      // Elevation filter
      if (filters.minElevation) {
        const minElevation = Number.parseFloat(filters.minElevation)
        if (activity.total_elevation_gain < minElevation) {
          return false
        }
      }

      if (filters.maxElevation) {
        const maxElevation = Number.parseFloat(filters.maxElevation)
        if (activity.total_elevation_gain > maxElevation) {
          return false
        }
      }

      // Speed filter (convert m/s to km/h)
      const speedKmh = activity.average_speed * 3.6

      if (filters.minSpeed) {
        const minSpeed = Number.parseFloat(filters.minSpeed)
        if (speedKmh < minSpeed) {
          return false
        }
      }

      if (filters.maxSpeed) {
        const maxSpeed = Number.parseFloat(filters.maxSpeed)
        if (speedKmh > maxSpeed) {
          return false
        }
      }

      return true
    })
  }, [activities, filters])

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (filters.searchQuery) count++
    if (filters.dateFrom) count++
    if (filters.dateTo) count++
    if (filters.minDistance) count++
    if (filters.maxDistance) count++
    if (filters.minElevation) count++
    if (filters.maxElevation) count++
    if (filters.minSpeed) count++
    if (filters.maxSpeed) count++
    return count
  }, [filters])

  return {
    filteredActivities,
    activeFilterCount,
  }
}
