interface StravaTokens {
  access_token: string
  refresh_token: string
  expires_at: number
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
    resource_state: number
  }
  type: string
  sport_type: string
  average_speed: number
  max_speed: number
  average_heartrate?: number
  max_heartrate?: number
  elev_high?: number
  elev_low?: number
}

interface StravaAthlete {
  id: number
  firstname: string
  lastname: string
  profile_medium: string
  profile: string
  city: string
  state: string
  country: string
  sex: string
  created_at: string
  updated_at: string
}

class StravaAPIError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message)
    this.name = "StravaAPIError"
  }
}

export class StravaAPI {
  private baseURL = "https://www.strava.com/api/v3"

  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const tokens = this.getStoredTokens()

    if (!tokens) {
      throw new StravaAPIError("No authentication tokens found", 401)
    }

    // Check if token needs refresh
    if (this.isTokenExpired(tokens)) {
      await this.refreshTokens()
    }

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${tokens.access_token}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new StravaAPIError(
        errorData.message || `HTTP ${response.status}`,
        response.status,
        errorData.errors?.[0]?.code,
      )
    }

    return response.json()
  }

  private getStoredTokens(): StravaTokens | null {
    if (typeof window === "undefined") return null

    const accessToken = localStorage.getItem("strava_access_token")
    const refreshToken = localStorage.getItem("strava_refresh_token")
    const expiresAt = localStorage.getItem("strava_expires_at")

    if (!accessToken || !refreshToken || !expiresAt) {
      return null
    }

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_at: Number.parseInt(expiresAt, 10),
    }
  }

  private isTokenExpired(tokens: StravaTokens): boolean {
    // Add 5 minute buffer
    return Date.now() / 1000 > tokens.expires_at - 300
  }

  private async refreshTokens(): Promise<void> {
    const tokens = this.getStoredTokens()
    if (!tokens) throw new StravaAPIError("No refresh token available", 401)

    try {
      const response = await fetch("/api/strava/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: tokens.refresh_token }),
      })

      if (!response.ok) {
        throw new Error("Token refresh failed")
      }

      const newTokens = await response.json()

      localStorage.setItem("strava_access_token", newTokens.access_token)
      localStorage.setItem("strava_refresh_token", newTokens.refresh_token)
      localStorage.setItem("strava_expires_at", newTokens.expires_at.toString())
    } catch (error) {
      // Clear invalid tokens
      this.clearTokens()
      throw new StravaAPIError("Token refresh failed", 401)
    }
  }

  public clearTokens(): void {
    if (typeof window === "undefined") return

    localStorage.removeItem("strava_access_token")
    localStorage.removeItem("strava_refresh_token")
    localStorage.removeItem("strava_expires_at")
  }

  public async getAthlete(): Promise<StravaAthlete> {
    return this.makeRequest<StravaAthlete>("/athlete")
  }

  public async getActivities(
    params: {
      page?: number
      per_page?: number
      before?: number
      after?: number
    } = {},
  ): Promise<StravaActivity[]> {
    const searchParams = new URLSearchParams()

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, value.toString())
      }
    })

    const queryString = searchParams.toString()
    const endpoint = `/athlete/activities${queryString ? `?${queryString}` : ""}`

    return this.makeRequest<StravaActivity[]>(endpoint)
  }

  public async getActivity(id: number): Promise<StravaActivity> {
    return this.makeRequest<StravaActivity>(`/activities/${id}`)
  }

  public async getActivityStream(id: number, types: string[] = ["latlng", "altitude", "time"]) {
    const typeString = types.join(",")
    return this.makeRequest(`/activities/${id}/streams?keys=${typeString}&key_by_type=true`)
  }

  public isAuthenticated(): boolean {
    const tokens = this.getStoredTokens()
    return tokens !== null && !this.isTokenExpired(tokens)
  }
}

export const stravaAPI = new StravaAPI()
