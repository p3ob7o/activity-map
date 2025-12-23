"use client"

import { useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

export default function AuthCallback() {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const code = searchParams.get("code")
    const error = searchParams.get("error")

    console.log("[v0] Auth callback received:", { code: !!code, error })

    if (error) {
      console.error("Strava auth error:", error)
      router.push("/?error=auth_failed")
      return
    }

    if (code) {
      console.log("[v0] Starting token exchange...")
      exchangeCodeForToken(code)
    } else {
      console.error("No code or error received in callback")
      router.push("/?error=auth_failed")
    }
  }, [searchParams, router])

  const exchangeCodeForToken = async (code: string) => {
    try {
      console.log("[v0] Exchanging code for token...")
      const response = await fetch("/api/strava/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      })

      const data = await response.json()
      console.log("[v0] Token exchange response:", { success: !!data.access_token })

      if (data.access_token) {
        localStorage.setItem("strava_access_token", data.access_token)
        localStorage.setItem("strava_refresh_token", data.refresh_token)
        localStorage.setItem("strava_expires_at", data.expires_at.toString())

        if (window.opener) {
          window.opener.postMessage({ type: "STRAVA_AUTH_SUCCESS" }, window.location.origin)
          window.close()
          return
        }

        router.push("/?success=connected")
      } else {
        throw new Error("No access token received")
      }
    } catch (error) {
      console.error("Error exchanging code for token:", error)

      if (window.opener) {
        window.opener.postMessage({ type: "STRAVA_AUTH_ERROR" }, window.location.origin)
        window.close()
        return
      }

      router.push("/?error=token_exchange_failed")
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-primary rounded-full flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-primary-foreground animate-spin" />
          </div>
          <CardTitle>Connecting to Strava</CardTitle>
          <CardDescription>Please wait while we authenticate your account...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center">
            <div className="animate-pulse text-muted-foreground">Setting up your activity tracker...</div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
