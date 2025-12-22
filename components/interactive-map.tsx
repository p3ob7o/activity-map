"use client"

import { useEffect, useRef, useState } from "react"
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

// Default fallback location (Vienna) and city-level zoom
const DEFAULT_CENTER: [number, number] = [48.2082, 16.3738]
const DEFAULT_ZOOM = 12 // City-level zoom

export function InteractiveMap({ activities, selectedActivity, onActivitySelect }: InteractiveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [mapError, setMapError] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)

  // Request user's location on mount
  useEffect(() => {
    if (typeof window !== "undefined" && "geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude])
        },
        (error) => {
          console.log("Geolocation not available or denied:", error.message)
          // Will use default location
        },
        { enableHighAccuracy: false, timeout: 5000, maximumAge: 300000 }
      )
    }
  }, [])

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

        // Use user's location if available, otherwise fall back to default
        const center = userLocation || DEFAULT_CENTER

        const map = L.map(mapRef.current, {
          zoomControl: true,
          scrollWheelZoom: true,
          doubleClickZoom: true,
          touchZoom: true,
        }).setView(center, DEFAULT_ZOOM)

        // Dark-themed map tiles to match the design
        const tileLayer = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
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
  }, [userLocation])

  // Update map center when user location becomes available
  useEffect(() => {
    if (mapInstanceRef.current && userLocation && activities.length === 0 && !selectedActivity) {
      mapInstanceRef.current.setView(userLocation, DEFAULT_ZOOM)
    }
  }, [userLocation, activities.length, selectedActivity])

  useEffect(() => {
    if (!mapInstanceRef.current || activities.length === 0) return

    const loadMarkersAndClusters = async () => {
      const L = require("leaflet")
      await import("leaflet.markercluster")
      await import("leaflet.markercluster/dist/MarkerCluster.css")
      await import("leaflet.markercluster/dist/MarkerCluster.Default.css")
      
      const map = mapInstanceRef.current
      if (!map) return

      // Remove existing layers (polylines, markers, and cluster groups)
      map.eachLayer((layer: any) => {
        if (layer instanceof L.Polyline || layer instanceof L.Marker || layer instanceof L.MarkerClusterGroup) {
          map.removeLayer(layer)
        }
      })

      // Also remove any stored cluster group
      if (mapInstanceRef.current.clusterGroup) {
        map.removeLayer(mapInstanceRef.current.clusterGroup)
        mapInstanceRef.current.clusterGroup = null
      }

      const allCoordinates: [number, number][] = []
      const colors = ["#3b82f6", "#f59e0b", "#dc2626", "#059669", "#7c3aed"]

      if (selectedActivity) {
        // Single activity view - no clustering needed
        if (selectedActivity.map?.summary_polyline) {
          const coordinates = decodePolyline(selectedActivity.map.summary_polyline)
          if (coordinates.length > 0) {
            L.polyline(coordinates, {
              color: "#ef4444",
              weight: 3,
              opacity: 1,
            }).addTo(map)

            const startIcon = L.divIcon({
              className: "custom-marker",
              html: `<div style="background-color: #ef4444; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.4);"></div>`,
              iconSize: [22, 22],
              iconAnchor: [11, 11],
            })
            L.marker(coordinates[0], { icon: startIcon }).addTo(map)

            if (coordinates.length > 1) {
              const endIcon = L.divIcon({
                className: "custom-marker",
                html: `<div style="background-color: #ef4444; width: 12px; height: 12px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.4);"></div>`,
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
        // Multiple activities view - use clustering for start markers
        const clusterGroup = L.markerClusterGroup({
          maxClusterRadius: 50,
          spiderfyOnMaxZoom: true,
          showCoverageOnHover: false,
          zoomToBoundsOnClick: false, // We'll handle click manually for better control
          animate: true,
          animateAddingMarkers: true,
          iconCreateFunction: (cluster: any) => {
            const count = cluster.getChildCount()
            let size = 'small'
            let dimensions = 36
            if (count >= 10) {
              size = 'medium'
              dimensions = 44
            }
            if (count >= 25) {
              size = 'large'
              dimensions = 52
            }
            
            return L.divIcon({
              html: `<div class="cluster-marker cluster-${size}">
                <span>${count}</span>
              </div>`,
              className: 'custom-cluster-icon',
              iconSize: L.point(dimensions, dimensions),
              iconAnchor: [dimensions / 2, dimensions / 2],
            })
          }
        })

        // Custom cluster click handler - zoom to show all FULL activity routes in the cluster
        clusterGroup.on('clusterclick', (e: any) => {
          const cluster = e.layer
          const childMarkers = cluster.getAllChildMarkers()
          
          if (childMarkers.length > 0) {
            // Collect ALL coordinates from ALL activity routes in this cluster
            const allRouteCoordinates: [number, number][] = []
            
            childMarkers.forEach((marker: any) => {
              // Each marker stores its full route coordinates
              if (marker.options.routeCoordinates) {
                allRouteCoordinates.push(...marker.options.routeCoordinates)
              }
            })
            
            if (allRouteCoordinates.length > 0) {
              // Calculate bounds from all route coordinates (not just start points)
              const routeBounds = getBounds(allRouteCoordinates)
              if (routeBounds) {
                map.fitBounds(routeBounds, {
                  padding: [40, 40],
                  maxZoom: 16,
                  animate: true
                })
              }
            }
          }
        })

        activities.forEach((activity, index) => {
          if (!activity.map?.summary_polyline) return

          const coordinates = decodePolyline(activity.map.summary_polyline)
          if (coordinates.length === 0) return

          allCoordinates.push(...coordinates)

          const color = colors[index % colors.length]

          // Add polyline to map
          const polyline = L.polyline(coordinates, {
            color: color,
            weight: 2,
            opacity: 0.6,
          }).addTo(map)

          polyline.on("click", () => {
            onActivitySelect?.(activity)
          })

          // Add start marker to cluster group (only start markers, no end markers in multi-activity view)
          if (coordinates.length > 0) {
            const startIcon = L.divIcon({
              className: "custom-marker",
              html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
              iconSize: [16, 16],
              iconAnchor: [8, 8],
            })

            // Store the full route coordinates on the marker so we can use them for cluster bounds
            const startMarker = L.marker(coordinates[0], { 
              icon: startIcon,
              routeCoordinates: coordinates  // Store full route for cluster bounds calculation
            })
            startMarker.on("click", () => {
              onActivitySelect?.(activity)
            })
            // Add to cluster group instead of map directly
            clusterGroup.addLayer(startMarker)
          }
          // Note: End markers removed in multi-activity view to avoid overlap with clusters
        })

        // Add cluster group to map
        map.addLayer(clusterGroup)
        mapInstanceRef.current.clusterGroup = clusterGroup

        if (allCoordinates.length > 0) {
          const bounds = getBounds(allCoordinates)
          if (bounds) {
            map.fitBounds(bounds, { padding: [20, 20] })
          }
        }
      }
    }

    loadMarkersAndClusters()
  }, [activities, selectedActivity, onActivitySelect])

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
    setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize()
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
      <section className="rounded-xl border border-border bg-card overflow-hidden relative group">
        <div className="absolute inset-0 bg-background/50 pointer-events-none z-0"></div>
        <div className="relative z-10 p-6">
          <h2 className="font-serif text-xl md:text-2xl text-foreground font-normal mb-1">Interactive Map</h2>
          <p className="text-sm text-muted-foreground">Your bike rides will be displayed here</p>
        </div>
        <div className="w-full aspect-square relative bg-card border-t border-border flex items-center justify-center">
          <div className="text-center">
            <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">{mapError}</p>
            <Button 
              variant="outline" 
              className="mt-4 bg-secondary/80 border-border text-foreground hover:bg-secondary hover:text-foreground" 
              onClick={() => window.location.reload()}
            >
              Retry
            </Button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div className="space-y-4">
      <section className={`rounded-xl border border-border bg-card overflow-hidden relative group ${isFullscreen ? "fixed inset-0 z-50 rounded-none" : ""}`}>
        <div className="absolute inset-0 bg-background/50 pointer-events-none z-0"></div>
        
        {/* Map Header */}
        <div className="relative z-10 p-6 flex items-start justify-between">
          <div>
            <h2 className="font-serif text-xl md:text-2xl text-foreground font-normal mb-1">Interactive Map</h2>
            <p className="text-sm text-muted-foreground">
              {activities.length > 0
                ? selectedActivity
                  ? `Showing route: ${selectedActivity.name}`
                  : `Showing ${activities.length} bike rides. Click on any route to see details.`
                : "Your bike rides will be displayed here"}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleFullscreen}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-secondary/80 backdrop-blur-sm text-xs text-foreground hover:bg-secondary hover:text-foreground transition-all"
          >
            {isFullscreen ? (
              <>
                <Minimize className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Exit</span>
              </>
            ) : (
              <>
                <Maximize className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Fullscreen</span>
              </>
            )}
          </Button>
        </div>

        {/* Map Container */}
        <div className={`w-full relative bg-card border-t border-border ${isFullscreen ? "h-[calc(100vh-120px)]" : "aspect-square"}`}>
          {/* Grid Pattern Background */}
          <div 
            className="absolute inset-0 opacity-30 pointer-events-none" 
            style={{ 
              backgroundImage: "radial-gradient(#262626 1px, transparent 1px)", 
              backgroundSize: "24px 24px" 
            }}
          />
          
          <div
            ref={mapRef}
            className="w-full h-full touch-manipulation relative z-10"
            style={{ minHeight: isFullscreen ? "calc(100vh - 120px)" : "100%" }}
          />
          
          {isLoading && (
            <div className="absolute inset-0 bg-card flex items-center justify-center z-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                <p className="text-muted-foreground text-sm">Loading map...</p>
              </div>
            </div>
          )}

          {/* Bottom attribution badge */}
          <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-md bg-card border border-border text-[10px] text-muted-foreground shadow-xl">
              Built with <span className="font-bold text-foreground">v0</span>
            </div>
          </div>
        </div>
      </section>

      {/* Selected Activity Details */}
      {selectedActivity && !isFullscreen && (
        <section className="rounded-xl border border-border bg-card overflow-hidden p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="min-w-0 flex-1 pr-2">
              <h3 className="font-serif text-lg md:text-xl text-foreground font-normal truncate">{selectedActivity.name}</h3>
              <p className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3 flex-shrink-0" />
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
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onActivitySelect?.(null)}
              className="h-8 w-8 p-0 flex-shrink-0 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="group">
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Distance</span>
                <MapPin className="w-3 h-3 text-muted-foreground group-hover:text-blue-500 transition-colors" />
              </div>
              <span className="font-serif text-lg text-foreground">{formatDistance(selectedActivity.distance)}</span>
            </div>
            <div className="group">
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Time</span>
                <Clock className="w-3 h-3 text-muted-foreground group-hover:text-blue-500 transition-colors" />
              </div>
              <span className="font-serif text-lg text-foreground">{formatTime(selectedActivity.moving_time)}</span>
            </div>
            <div className="group">
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Elevation</span>
                <Mountain className="w-3 h-3 text-muted-foreground group-hover:text-blue-500 transition-colors" />
              </div>
              <span className="font-serif text-lg text-foreground">{formatElevation(selectedActivity.total_elevation_gain)}</span>
            </div>
            <div className="group">
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Avg Speed</span>
                <Activity className="w-3 h-3 text-muted-foreground group-hover:text-blue-500 transition-colors" />
              </div>
              <span className="font-serif text-lg text-foreground">{formatSpeed(selectedActivity.average_speed)}</span>
            </div>
          </div>
          
          <div className="mt-4 flex gap-2 flex-wrap">
            <Badge variant="secondary" className="text-xs bg-secondary text-muted-foreground">
              {selectedActivity.type}
            </Badge>
            {selectedActivity.sport_type && selectedActivity.sport_type !== selectedActivity.type && (
              <Badge variant="outline" className="text-xs border-border text-muted-foreground">
                {selectedActivity.sport_type}
              </Badge>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
