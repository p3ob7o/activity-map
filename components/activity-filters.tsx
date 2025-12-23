"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Search, Filter, X, ChevronUp, Calendar, MapPin, Mountain, Zap, CalendarDays } from "lucide-react"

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
    <section className="rounded-xl border border-border bg-card overflow-hidden">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <button className="w-full text-left p-6 border-b border-border flex items-center justify-between cursor-pointer hover:bg-secondary/30 transition-colors focus:outline-none group">
            <div className="flex items-center gap-3">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <h2 className="font-serif text-xl md:text-2xl text-foreground font-normal">Filters & Search</h2>
              {hasActiveFilters && (
                <Badge variant="secondary" className="ml-2 text-xs px-2 py-0.5">
                  {activeFilterCount}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    onClearFilters()
                  }}
                  className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3 h-3 sm:mr-1" />
                  <span className="hidden sm:inline">Clear</span>
                </Button>
              )}
              <div className={`transition-transform duration-300 ${isOpen ? '' : 'rotate-180'}`}>
                <ChevronUp className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
              </div>
            </div>
          </button>
        </CollapsibleTrigger>
        
        <CollapsibleContent className="transition-all duration-300 ease-in-out overflow-hidden">
          <div className="p-6 space-y-6">
            {/* Search */}
            <div className="space-y-2">
              <Label htmlFor="search" className="text-xs text-muted-foreground font-medium ml-1">
                Search activities
              </Label>
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
                <Input
                  id="search"
                  placeholder="Search by activity name..."
                  value={filters.searchQuery}
                  onChange={(e) => updateFilter("searchQuery", e.target.value)}
                  className="w-full bg-input border border-border rounded-lg py-2.5 pl-10 pr-4 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all"
                />
              </div>
            </div>

            {/* Date Range */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">Date Range</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="dateFrom" className="block text-[10px] text-muted-foreground mb-1.5 ml-1">
                    From
                  </Label>
                  <div className="relative">
                    <Input
                      id="dateFrom"
                      type="date"
                      placeholder="yyyy-mm-dd"
                      value={filters.dateFrom}
                      onChange={(e) => updateFilter("dateFrom", e.target.value)}
                      className="w-full bg-input border border-border rounded-lg py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-blue-500/50 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="dateTo" className="block text-[10px] text-muted-foreground mb-1.5 ml-1">
                    To
                  </Label>
                  <div className="relative">
                    <Input
                      id="dateTo"
                      type="date"
                      placeholder="yyyy-mm-dd"
                      value={filters.dateTo}
                      onChange={(e) => updateFilter("dateTo", e.target.value)}
                      className="w-full bg-input border border-border rounded-lg py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-blue-500/50 transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Distance */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">Distance (km)</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minDistance" className="block text-[10px] text-muted-foreground mb-1.5 ml-1">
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
                    className="w-full bg-input border border-border rounded-lg py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-blue-500/50 transition-all"
                  />
                </div>
                <div>
                  <Label htmlFor="maxDistance" className="block text-[10px] text-muted-foreground mb-1.5 ml-1">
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
                    className="w-full bg-input border border-border rounded-lg py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-blue-500/50 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Elevation */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mountain className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">Elevation Gain (m)</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minElevation" className="block text-[10px] text-muted-foreground mb-1.5 ml-1">
                    Min
                  </Label>
                  <Input
                    id="minElevation"
                    type="number"
                    placeholder="0"
                    min="0"
                    value={filters.minElevation}
                    onChange={(e) => updateFilter("minElevation", e.target.value)}
                    className="w-full bg-input border border-border rounded-lg py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-blue-500/50 transition-all"
                  />
                </div>
                <div>
                  <Label htmlFor="maxElevation" className="block text-[10px] text-muted-foreground mb-1.5 ml-1">
                    Max
                  </Label>
                  <Input
                    id="maxElevation"
                    type="number"
                    placeholder="3000"
                    min="0"
                    value={filters.maxElevation}
                    onChange={(e) => updateFilter("maxElevation", e.target.value)}
                    className="w-full bg-input border border-border rounded-lg py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-blue-500/50 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Speed */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Zap className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">Average Speed (km/h)</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minSpeed" className="block text-[10px] text-muted-foreground mb-1.5 ml-1">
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
                    className="w-full bg-input border border-border rounded-lg py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-blue-500/50 transition-all"
                  />
                </div>
                <div>
                  <Label htmlFor="maxSpeed" className="block text-[10px] text-muted-foreground mb-1.5 ml-1">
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
                    className="w-full bg-input border border-border rounded-lg py-2.5 px-3 text-sm text-foreground focus:outline-none focus:border-blue-500/50 transition-all"
                  />
                </div>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </section>
  )
}
