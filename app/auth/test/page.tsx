"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Bike, CheckCircle, XCircle, AlertCircle, ExternalLink } from "lucide-react"

export default function AuthTestPage() {
  const [testResults, setTestResults] = useState<{
    clientId: boolean | null
    redirectUri: string
    authUrl: string
    configStatus: "unknown" | "correct" | "incorrect"
  }>({
    clientId: null,
    redirectUri: "",
    authUrl: "",
    configStatus: "unknown",
  })

  const runTests = () => {
    const clientId = process.env.NEXT_PUBLIC_STRAVA_CLIENT_ID
    const redirectUri = `${window.location.origin}/auth/callback`
    const scope = "read,activity:read_all"
    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${clientId}&response_type=code&redirect_uri=${redirectUri}&approval_prompt=force&scope=${scope}`

    // Extract domain from current URL
    const currentDomain = window.location.hostname

    setTestResults({
      clientId: !!clientId,
      redirectUri,
      authUrl,
      configStatus: "unknown",
    })

    console.log("[v0] OAuth Test Results:")
    console.log("[v0] Client ID present:", !!clientId)
    console.log("[v0] Client ID value:", clientId)
    console.log("[v0] Redirect URI:", redirectUri)
    console.log("[v0] Current domain:", currentDomain)
    console.log("[v0] Auth URL:", authUrl)
  }

  const testStravaConnection = () => {
    if (!testResults.clientId) {
      alert("Please run tests first to check configuration")
      return
    }

    // Open in new tab to test
    window.open(testResults.authUrl, "_blank")
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="container mx-auto max-w-2xl">
        <Card className="mb-6">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <Bike className="w-8 h-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">Strava OAuth Configuration Test</CardTitle>
            <CardDescription>Test your Strava app configuration and OAuth flow</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={runTests} className="w-full">
              Run Configuration Tests
            </Button>

            {testResults.clientId !== null && (
              <div className="space-y-4">
                <div className="grid gap-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">Client ID Present</span>
                    {testResults.clientId ? (
                      <Badge variant="default" className="gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Yes
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="gap-1">
                        <XCircle className="w-3 h-3" />
                        Missing
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="font-medium">Redirect URI</div>
                    <div className="text-sm bg-muted p-2 rounded font-mono break-all">{testResults.redirectUri}</div>
                  </div>

                  <div className="space-y-2">
                    <div className="font-medium">Required Strava App Configuration</div>
                    <div className="text-sm bg-muted p-3 rounded space-y-2">
                      <div>
                        <strong>Authorization Callback Domain:</strong>
                      </div>
                      <div className="font-mono bg-background p-2 rounded border">{window.location.hostname}</div>
                    </div>
                  </div>
                </div>

                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <div>To fix the "blocked content" error:</div>
                      <ol className="list-decimal list-inside space-y-1 text-sm">
                        <li>
                          Go to{" "}
                          <a
                            href="https://developers.strava.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline inline-flex items-center gap-1"
                          >
                            developers.strava.com <ExternalLink className="w-3 h-3" />
                          </a>
                        </li>
                        <li>Edit your Strava application</li>
                        <li>
                          Set "Authorization Callback Domain" to:{" "}
                          <code className="bg-muted px-1 rounded">{window.location.hostname}</code>
                        </li>
                        <li>Save changes and test again</li>
                      </ol>
                    </div>
                  </AlertDescription>
                </Alert>

                {testResults.clientId && (
                  <Button onClick={testStravaConnection} variant="outline" className="w-full bg-transparent">
                    Test Strava Connection (New Tab)
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Troubleshooting Steps</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-medium">1. Environment Variables</h4>
              <p className="text-sm text-muted-foreground">
                Ensure you have set these environment variables in your v0 project settings:
              </p>
              <ul className="text-sm space-y-1 ml-4">
                <li>
                  • <code>NEXT_PUBLIC_STRAVA_CLIENT_ID</code>
                </li>
                <li>
                  • <code>STRAVA_CLIENT_ID</code>
                </li>
                <li>
                  • <code>STRAVA_CLIENT_SECRET</code>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">2. Strava App Settings</h4>
              <p className="text-sm text-muted-foreground">
                In your Strava app configuration, make sure the Authorization Callback Domain matches exactly.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">3. Common Issues</h4>
              <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                <li>• Domain mismatch between app config and actual domain</li>
                <li>• Missing environment variables</li>
                <li>• Incorrect client ID or secret</li>
                <li>• Browser blocking popups (try redirect method)</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
