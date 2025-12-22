// Demo data for testing the app without Strava authentication
// Replace this with real data exported from your Strava account

export const demoUser = {
  id: 12345,
  firstname: "Demo",
  lastname: "User",
  profile: "/placeholder-user.jpg",
  city: "San Francisco",
  state: "CA",
  country: "United States",
}

// Sample activities for demo mode - replace with your real Strava data
export const demoActivities = [
  {
    id: 1001,
    name: "Morning Bay Loop",
    distance: 42500,
    moving_time: 5400,
    total_elevation_gain: 320,
    start_date: "2024-12-20T07:30:00Z",
    start_latlng: [37.7749, -122.4194] as [number, number],
    end_latlng: [37.7749, -122.4194] as [number, number],
    map: {
      summary_polyline: "ohreFnzejVjAzBtCvDhBxCzArBpBnDdCpErBtDzBvDnCpEdCxEhCrEpBtDnCtEnCvEtBpDrCpFfCvFpBbFzAfEnAbE~@pFn@xFl@xGf@nHXpHLlHClHTjICnIYpHk@tGy@zFkAnFuAlEoBnEeCxDkCrCoCtBsCjBwCvAyCdAyC^yCHuCUsCk@sCaA}B{AoBgBeBuBkB}BiByC}AuDkA}Dy@wEi@_F[oF"
    },
    type: "Ride",
    sport_type: "Ride",
    average_speed: 7.87,
    max_speed: 14.2,
  },
  {
    id: 1002,
    name: "Evening Coastal Ride",
    distance: 35200,
    moving_time: 4800,
    total_elevation_gain: 180,
    start_date: "2024-12-18T17:00:00Z",
    start_latlng: [37.8044, -122.2712] as [number, number],
    end_latlng: [37.8044, -122.2712] as [number, number],
    map: {
      summary_polyline: "mcpeFfinjVmBnCyBzBwBtBuBjBsBbBqBtAoBlAkB~@iBp@gB`@eB\\cBLaBFaBAaBKcBUeBe@eBs@eBaAeBoAeBcBeBsBcB}BeBeDcBuEaBcGaBmHaByI_BaKaBoKaBwK"
    },
    type: "Ride",
    sport_type: "Ride",
    average_speed: 7.33,
    max_speed: 12.8,
  },
  {
    id: 1003,
    name: "Hill Climb Training",
    distance: 28300,
    moving_time: 4200,
    total_elevation_gain: 650,
    start_date: "2024-12-15T08:00:00Z",
    start_latlng: [37.8716, -122.2727] as [number, number],
    end_latlng: [37.8716, -122.2727] as [number, number],
    map: {
      summary_polyline: "ytteFhhnjVoBtCmBvCiBxCeBzCcB|CaB~C_BbDyAdDwAfDsAhDoAlDoAjDkAnDiArDeAvD"
    },
    type: "Ride",
    sport_type: "Ride",
    average_speed: 6.74,
    max_speed: 18.5,
  },
  {
    id: 1004,
    name: "Weekend Long Ride",
    distance: 85600,
    moving_time: 10800,
    total_elevation_gain: 890,
    start_date: "2024-12-14T06:00:00Z",
    start_latlng: [37.7749, -122.4194] as [number, number],
    end_latlng: [37.7749, -122.4194] as [number, number],
    map: {
      summary_polyline: "ohreFnzejVjAzBtCvDhBxCzArBpBnDdCpErBtDzBvDnCpEdCxEhCrEpBtDnCtEnCvEtBpDrCpFfCvFpBbFzAfEnAbE~@pFn@xFl@xGf@nHXpHLlHClHTjICnIYpHk@tGy@zFkAnFuAlEoBnEeCxDkCrCoCtBsCjBwCvAyCdAyC"
    },
    type: "Ride",
    sport_type: "Ride",
    average_speed: 7.93,
    max_speed: 16.2,
  },
  {
    id: 1005,
    name: "Quick Coffee Ride",
    distance: 15200,
    moving_time: 2100,
    total_elevation_gain: 85,
    start_date: "2024-12-12T10:00:00Z",
    start_latlng: [37.7849, -122.4094] as [number, number],
    end_latlng: [37.7849, -122.4094] as [number, number],
    map: {
      summary_polyline: "kireFnyejVcAjBgAdBkAvAoAnAqA~@sAp@uAb@uAPwADwAIwAYuAi@sAy@qAiAmAyAiAgBgA}BeAwC_AyD"
    },
    type: "Ride",
    sport_type: "Ride",
    average_speed: 7.24,
    max_speed: 11.5,
  },
]

// Type definition for activities
export interface DemoActivity {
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
