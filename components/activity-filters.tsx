"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Search, Filter, X, ChevronDown, ChevronUp, Calendar, MapPin, Mountain, Activity } from "lucide-react"

export interface ActivityFilters {
  searchQuery: string
  dateFrom: string
  dateTo: string
  minDistance: string
  maxDistance: string
  minElevation: string
  maxElevation: string
  minSpeed: string
  maxSpeed: string
}

interface ActivityFiltersProps {
  filters: ActivityFilters
  onFiltersChange: (filters: ActivityFilters) => void
  onClearFilters: () => void
  activeFilterCount: number
}

export function ActivityFiltersComponent({
  filters,
  onFiltersChange,
  onClearFilters,
  activeFilterCount,
}: ActivityFiltersProps) {
  const [isOpen, setIsOpen] = useState(false)

  const updateFilter = (key: keyof ActivityFilters, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    })
  }

  const hasActiveFilters = activeFilterCount > 0

  return (
    <Card>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Filter className="w-4 h-4 flex-shrink-0" />
                <CardTitle className="text-base sm:text-lg truncate">Filters & Search</CardTitle>
                {hasActiveFilters && (
                  <Badge variant="secondary" className="ml-2 text-xs px-2 py-0.5">
                    {activeFilterCount}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      onClearFilters()
                    }}
                    className="h-7 px-2 text-xs"
                  >
                    <X className="w-3 h-3 sm:mr-1" />
                    <span className="hidden sm:inline">Clear</span>
                  </Button>
                )}
                {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </div>
            <CardDescription className="text-sm">Filter and search your bike rides</CardDescription>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-4 sm:space-y-6">
            {/* Search */}
            <div className="space-y-2">
              <Label htmlFor="search" className="flex items-center gap-2 text-sm">
                <Search className="w-4 h-4" />
                Search rides
              </Label>
              <Input
                id="search"
                placeholder="Search by ride name..."
                value={filters.searchQuery}
                onChange={(e) => updateFilter("searchQuery", e.target.value)}
                className="text-sm"
              />
            </div>

            {/* Date Range */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4" />
                Date Range
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="dateFrom" className="text-xs text-muted-foreground">
                    From
                  </Label>
                  <Input
                    id="dateFrom"
                    type="date"
                    value={filters.dateFrom}
                    onChange={(e) => updateFilter("dateFrom", e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="dateTo" className="text-xs text-muted-foreground">
                    To
                  </Label>
                  <Input
                    id="dateTo"
                    type="date"
                    value={filters.dateTo}
                    onChange={(e) => updateFilter("dateTo", e.target.value)}
                    className="text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Distance Range */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4" />
                Distance (km)
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="minDistance" className="text-xs text-muted-foreground">
                    Min
                  </Label>
                  <Input
                    id="minDistance"
                    type="number"
                    placeholder="0"
                    min="0"
                    step="0.1"
                    value={filters.minDistance}
                    onChange={(e) => updateFilter("minDistance", e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="maxDistance" className="text-xs text-muted-foreground">
                    Max
                  </Label>
                  <Input
                    id="maxDistance"
                    type="number"
                    placeholder="200"
                    min="0"
                    step="0.1"
                    value={filters.maxDistance}
                    onChange={(e) => updateFilter("maxDistance", e.target.value)}
                    className="text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Elevation Range */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-sm">
                <Mountain className="w-4 h-4" />
                Elevation Gain (m)
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="minElevation" className="text-xs text-muted-foreground">
                    Min
                  </Label>
                  <Input
                    id="minElevation"
                    type="number"
                    placeholder="0"
                    min="0"
                    value={filters.minElevation}
                    onChange={(e) => updateFilter("minElevation", e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="maxElevation" className="text-xs text-muted-foreground">
                    Max
                  </Label>
                  <Input
                    id="maxElevation"
                    type="number"
                    placeholder="3000"
                    min="0"
                    value={filters.maxElevation}
                    onChange={(e) => updateFilter("maxElevation", e.target.value)}
                    className="text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Speed Range */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-sm">
                <Activity className="w-4 h-4" />
                Average Speed (km/h)
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="minSpeed" className="text-xs text-muted-foreground">
                    Min
                  </Label>
                  <Input
                    id="minSpeed"
                    type="number"
                    placeholder="0"
                    min="0"
                    step="0.1"
                    value={filters.minSpeed}
                    onChange={(e) => updateFilter("minSpeed", e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="maxSpeed" className="text-xs text-muted-foreground">
                    Max
                  </Label>
                  <Input
                    id="maxSpeed"
                    type="number"
                    placeholder="60"
                    min="0"
                    step="0.1"
                    value={filters.maxSpeed}
                    onChange={(e) => updateFilter("maxSpeed", e.target.value)}
                    className="text-sm"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}
