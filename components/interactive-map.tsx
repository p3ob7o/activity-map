"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Calendar, Clock, Mountain, Activity, X, Maximize, Minimize } from "lucide-react"
import { decodePolyline, getBounds } from "@/lib/polyline"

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

interface InteractiveMapProps {
  activities: StravaActivity[]
  selectedActivity?: StravaActivity | null
  onActivitySelect?: (activity: StravaActivity | null) => void
}

export function InteractiveMap({ activities, selectedActivity, onActivitySelect }: InteractiveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [mapError, setMapError] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    let isMounted = true

    const initializeMap = async () => {
      try {
        const L = await import("leaflet")
        await import("leaflet/dist/leaflet.css")

        delete (L.Icon.Default.prototype as any)._getIconUrl
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
          iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
          shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
        })

        if (!isMounted || !mapRef.current) return

        const map = L.map(mapRef.current, {
          zoomControl: true,
          scrollWheelZoom: true,
          doubleClickZoom: true,
          touchZoom: true,
        }).setView([40.7128, -74.006], 10)

        const tileLayer = L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
          maxZoom: 18,
        }).addTo(map)

        mapInstanceRef.current = map
        mapInstanceRef.current.tileLayer = tileLayer

        if (isMounted) {
          setIsLoading(false)
          setMapError(null)
        }
      } catch (error) {
        console.error("Error initializing map:", error)
        if (isMounted) {
          setMapError("Failed to load map")
          setIsLoading(false)
        }
      }
    }

    initializeMap()

    return () => {
      isMounted = false
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!mapInstanceRef.current || activities.length === 0) return

    const L = require("leaflet")
    const map = mapInstanceRef.current

    map.eachLayer((layer: any) => {
      if (layer instanceof L.Polyline || layer instanceof L.Marker) {
        map.removeLayer(layer)
      }
    })

    const allCoordinates: [number, number][] = []
    const colors = ["#0891b2", "#f59e0b", "#dc2626", "#059669", "#7c3aed"]

    if (selectedActivity) {
      if (selectedActivity.map?.summary_polyline) {
        const coordinates = decodePolyline(selectedActivity.map.summary_polyline)
        if (coordinates.length > 0) {
          const polyline = L.polyline(coordinates, {
            color: "#dc2626",
            weight: 4,
            opacity: 1,
          }).addTo(map)

          const startIcon = L.divIcon({
            className: "custom-marker",
            html: `<div style="background-color: #dc2626; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.4);"></div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          })
          L.marker(coordinates[0], { icon: startIcon }).addTo(map)

          if (coordinates.length > 1) {
            const endIcon = L.divIcon({
              className: "custom-marker",
              html: `<div style="background-color: #dc2626; width: 12px; height: 12px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.4);"></div>`,
              iconSize: [18, 18],
              iconAnchor: [9, 9],
            })
            L.marker(coordinates[coordinates.length - 1], { icon: endIcon }).addTo(map)
          }

          const bounds = getBounds(coordinates)
          if (bounds) {
            map.fitBounds(bounds, { padding: [40, 40] })
          }
        }
      }
    } else {
      activities.forEach((activity, index) => {
        if (!activity.map?.summary_polyline) return

        const coordinates = decodePolyline(activity.map.summary_polyline)
        if (coordinates.length === 0) return

        allCoordinates.push(...coordinates)

        const color = colors[index % colors.length]

        const polyline = L.polyline(coordinates, {
          color: color,
          weight: 3,
          opacity: 0.8,
        }).addTo(map)

        polyline.on("click", () => {
          onActivitySelect?.(activity)
        })

        if (coordinates.length > 0) {
          const startIcon = L.divIcon({
            className: "custom-marker",
            html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          })

          const startMarker = L.marker(coordinates[0], { icon: startIcon }).addTo(map)
          startMarker.on("click", () => {
            onActivitySelect?.(activity)
          })
        }

        if (coordinates.length > 1) {
          const endIcon = L.divIcon({
            className: "custom-marker",
            html: `<div style="background-color: ${color}; width: 8px; height: 8px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
            iconSize: [12, 12],
            iconAnchor: [6, 6],
          })

          const endMarker = L.marker(coordinates[coordinates.length - 1], { icon: endIcon }).addTo(map)
          endMarker.on("click", () => {
            onActivitySelect?.(activity)
          })
        }
      })

      if (allCoordinates.length > 0) {
        const bounds = getBounds(allCoordinates)
        if (bounds) {
          map.fitBounds(bounds, { padding: [20, 20] })
        }
      }
    }
  }, [activities, selectedActivity, onActivitySelect])

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
    setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize()
        // Force tile layer refresh in fullscreen mode
        if (mapInstanceRef.current.tileLayer) {
          mapInstanceRef.current.tileLayer.redraw()
        }
      }
    }, 200)
  }

  const formatDistance = (meters: number) => (meters / 1000).toFixed(1) + " km"
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}h ${minutes}m`
  }
  const formatElevation = (meters: number) => Math.round(meters) + " m"
  const formatSpeed = (metersPerSecond: number) => (metersPerSecond * 3.6).toFixed(1) + " km/h"

  if (mapError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Interactive Map</CardTitle>
          <CardDescription>Your bike rides will be displayed here</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96 bg-muted rounded-lg flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">{mapError}</p>
              <Button variant="outline" className="mt-4 bg-transparent" onClick={() => window.location.reload()}>
                Retry
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card className={isFullscreen ? "fixed inset-0 z-50 rounded-none" : ""}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg sm:text-xl">Interactive Map</CardTitle>
              <CardDescription className="text-sm">
                {activities.length > 0
                  ? selectedActivity
                    ? `Showing route: ${selectedActivity.name}`
                    : `Showing ${activities.length} bike rides. Click on any route to see details.`
                  : "Your bike rides will be displayed here"}
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleFullscreen}
              className="flex items-center gap-2 bg-transparent"
            >
              {isFullscreen ? (
                <>
                  <Minimize className="w-4 h-4" />
                  <span className="hidden sm:inline">Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <Maximize className="w-4 h-4" />
                  <span className="hidden sm:inline">Fullscreen</span>
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <div
              ref={mapRef}
              className={`w-full rounded-lg border bg-muted touch-manipulation ${
                isFullscreen ? "h-[calc(100vh-200px)]" : "h-64 sm:h-96"
              }`}
              style={{ minHeight: isFullscreen ? "calc(100vh - 200px)" : "256px" }}
            />
            {isLoading && (
              <div className="absolute inset-0 bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                  <p className="text-muted-foreground text-sm">Loading map...</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {selectedActivity && !isFullscreen && (
        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
            <div className="min-w-0 flex-1 pr-2">
              <CardTitle className="text-base sm:text-lg truncate">{selectedActivity.name}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1 text-xs sm:text-sm">
                <Calendar className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="truncate">
                  {new Date(selectedActivity.start_date).toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onActivitySelect?.(null)}
              className="h-8 w-8 p-0 flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-medium truncate">
                    {formatDistance(selectedActivity.distance)}
                  </div>
                  <div className="text-xs text-muted-foreground">Distance</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-medium truncate">
                    {formatTime(selectedActivity.moving_time)}
                  </div>
                  <div className="text-xs text-muted-foreground">Moving Time</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Mountain className="w-3 h-3 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-medium truncate">
                    {formatElevation(selectedActivity.total_elevation_gain)}
                  </div>
                  <div className="text-xs text-muted-foreground">Elevation</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Activity className="w-3 h-3 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-medium truncate">
                    {formatSpeed(selectedActivity.average_speed)}
                  </div>
                  <div className="text-xs text-muted-foreground">Avg Speed</div>
                </div>
              </div>
            </div>
            <div className="mt-3 sm:mt-4 flex gap-2 flex-wrap">
              <Badge variant="secondary" className="text-xs">
                {selectedActivity.type}
              </Badge>
              {selectedActivity.sport_type && selectedActivity.sport_type !== selectedActivity.type && (
                <Badge variant="outline" className="text-xs">
                  {selectedActivity.sport_type}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
