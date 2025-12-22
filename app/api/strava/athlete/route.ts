import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization")

    if (!authorization) {
      return NextResponse.json({ error: "Authorization header required" }, { status: 401 })
    }

    const response = await fetch("https://www.strava.com/api/v3/athlete", {
      headers: {
        Authorization: authorization,
      },
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch athlete data")
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Athlete fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch athlete data" }, { status: 500 })
  }
}
