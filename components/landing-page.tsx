"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/theme-toggle"
import { StravaLogo } from "@/components/strava-logo"
import { 
  Map, 
  Filter, 
  Mountain, 
  Route, 
  Clock, 
  Zap, 
  ChevronDown,
  Activity,
  Globe,
  BarChart3,
  Sparkles,
  ArrowRight,
  Check
} from "lucide-react"

interface LandingPageProps {
  onConnect: () => void
  errorMessage?: string | null
}

export function LandingPage({ onConnect, errorMessage }: LandingPageProps) {
  const [mounted, setMounted] = useState(false)
  const [activeFeature, setActiveFeature] = useState(0)
  const heroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
    
    // Auto-rotate features
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % 4)
    }, 4000)
    
    return () => clearInterval(interval)
  }, [])

  const features = [
    {
      icon: <Map className="w-5 h-5" />,
      title: "Unified Map View",
      description: "See every activity you've ever done on one beautiful, interactive map. Routes are color-coded and clustered for clarity.",
      color: "#3b82f6"
    },
    {
      icon: <Filter className="w-5 h-5" />,
      title: "Smart Filters",
      description: "Filter by date, distance, elevation, or speed. Find that epic mountain climb from last summer in seconds.",
      color: "#f59e0b"
    },
    {
      icon: <BarChart3 className="w-5 h-5" />,
      title: "Aggregate Stats",
      description: "Total distance, moving time, elevation gained—see your accomplishments at a glance across all filtered activities.",
      color: "#059669"
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: "Dark Mode First",
      description: "Designed for the dark theme lovers. A premium, distraction-free interface that puts your routes center stage.",
      color: "#7c3aed"
    }
  ]

  const stats = [
    { value: "∞", label: "Activities Supported" },
    { value: "0", label: "Data Stored" },
    { value: "100%", label: "Privacy Focused" }
  ]

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Gradient orbs */}
        <div 
          className="absolute w-[800px] h-[800px] rounded-full blur-[120px] opacity-20"
          style={{ 
            background: "radial-gradient(circle, #FC4C02 0%, transparent 70%)",
            top: "-20%",
            right: "-10%",
            animation: "float 20s ease-in-out infinite"
          }}
        />
        <div 
          className="absolute w-[600px] h-[600px] rounded-full blur-[100px] opacity-15"
          style={{ 
            background: "radial-gradient(circle, #3b82f6 0%, transparent 70%)",
            bottom: "-10%",
            left: "-5%",
            animation: "float 25s ease-in-out infinite reverse"
          }}
        />
        {/* Grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px"
          }}
        />
      </div>

      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between backdrop-blur-md bg-card/30 rounded-2xl border border-border/50 px-6 py-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FC4C02] to-[#E04402] flex items-center justify-center shadow-lg shadow-[#FC4C02]/20">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <span className="font-serif text-xl">Activity Map</span>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Button 
                onClick={onConnect}
                size="sm"
                className="bg-[#FC4C02] hover:bg-[#E04402] text-white font-medium gap-2 rounded-xl hidden sm:flex"
              >
                <StravaLogo className="w-4 h-4" />
                Connect
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center px-6 pt-24">
        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className={`transition-all duration-700 delay-100 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <Badge 
              variant="outline" 
              className="mb-8 px-4 py-2 text-sm border-[#FC4C02]/30 bg-[#FC4C02]/5 text-[#FC4C02] rounded-full"
            >
              <Sparkles className="w-3.5 h-3.5 mr-2" />
              Your fitness journey, visualized
            </Badge>
          </div>

          {/* Main Headline */}
          <h1 className={`font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-normal mb-6 leading-[1.1] transition-all duration-700 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            Every activity.
            <br />
            <span className="relative">
              One map.
              <svg className="absolute -bottom-2 left-0 w-full h-3 text-[#FC4C02]/60" viewBox="0 0 200 12" preserveAspectRatio="none">
                <path d="M0,8 Q50,0 100,8 T200,8" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/>
              </svg>
            </span>
          </h1>

          {/* Subtitle */}
          <p className={`text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed transition-all duration-700 delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            Connect your Strava account and instantly visualize your entire activity history 
            on a beautiful, interactive map. Filter, explore, and rediscover your adventures.
          </p>

          {/* CTA Buttons */}
          <div className={`flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 transition-all duration-700 delay-400 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <Button 
              onClick={onConnect}
              size="lg"
              className="w-full sm:w-auto bg-[#FC4C02] hover:bg-[#E04402] text-white font-medium h-14 px-8 text-base gap-3 rounded-2xl shadow-xl shadow-[#FC4C02]/20 hover:shadow-[#FC4C02]/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <StravaLogo className="w-5 h-5" />
              Connect with Strava
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button 
              variant="outline"
              size="lg"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="w-full sm:w-auto h-14 px-8 text-base rounded-2xl border-border/50 bg-card/30 backdrop-blur-sm hover:bg-card/50"
            >
              See how it works
              <ChevronDown className="w-4 h-4 ml-2" />
            </Button>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-8 p-4 rounded-2xl bg-destructive/10 border border-destructive/30 text-destructive max-w-md mx-auto">
              <p className="text-sm">
                {errorMessage === "auth_failed" && "Authentication failed. Please try again."}
                {errorMessage === "token_exchange_failed" && "Failed to connect to Strava. Please try again."}
                {errorMessage !== "auth_failed" && errorMessage !== "token_exchange_failed" && "Connection error. Please try again."}
              </p>
            </div>
          )}

          {/* Stats */}
          <div className={`flex justify-center gap-8 sm:gap-16 transition-all duration-700 delay-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="font-serif text-3xl sm:text-4xl text-foreground mb-1">{stat.value}</div>
                <div className="text-xs sm:text-sm text-muted-foreground uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className={`absolute bottom-8 left-1/2 -translate-x-1/2 transition-all duration-700 delay-700 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
          <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2">
            <div className="w-1 h-2 rounded-full bg-muted-foreground/50 animate-bounce" />
          </div>
        </div>
      </section>

      {/* Map Preview Section */}
      <section className="relative py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className={`relative rounded-3xl border border-border/50 bg-card/30 backdrop-blur-sm overflow-hidden shadow-2xl transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            {/* Fake browser chrome */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50 bg-card/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <div className="w-3 h-3 rounded-full bg-green-500/70" />
              </div>
              <div className="flex-1 mx-4">
                <div className="max-w-sm mx-auto h-7 rounded-lg bg-secondary/50 flex items-center justify-center">
                      <span className="text-[11px] text-muted-foreground">activity-map.vercel.app</span>
                </div>
              </div>
            </div>
            
            {/* Map mockup */}
            <div className="relative aspect-[16/9] bg-[#171717] overflow-hidden">
              {/* Simulated map background */}
              <div 
                className="absolute inset-0"
                style={{
                  background: `
                    radial-gradient(circle at 30% 40%, rgba(59, 130, 246, 0.15) 0%, transparent 40%),
                    radial-gradient(circle at 70% 60%, rgba(252, 76, 2, 0.1) 0%, transparent 40%),
                    #0f0f0f
                  `
                }}
              />
              
              {/* Grid overlay */}
              <div 
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage: `
                    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
                  `,
                  backgroundSize: "40px 40px"
                }}
              />

              {/* Animated route lines */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 450">
                {/* Route 1 - Blue */}
                <path 
                  d="M100,300 Q200,200 300,250 T500,180 Q600,150 700,200" 
                  stroke="#3b82f6" 
                  strokeWidth="3" 
                  fill="none" 
                  strokeLinecap="round"
                  className="animate-draw-route"
                  style={{ animationDelay: "0s" }}
                />
                {/* Route 2 - Orange */}
                <path 
                  d="M150,350 Q250,280 350,320 T550,250 Q650,220 750,280" 
                  stroke="#FC4C02" 
                  strokeWidth="3" 
                  fill="none" 
                  strokeLinecap="round"
                  className="animate-draw-route"
                  style={{ animationDelay: "0.5s" }}
                />
                {/* Route 3 - Green */}
                <path 
                  d="M80,250 Q180,180 280,220 T480,150 Q580,120 680,170" 
                  stroke="#059669" 
                  strokeWidth="2.5" 
                  fill="none" 
                  strokeLinecap="round"
                  className="animate-draw-route"
                  style={{ animationDelay: "1s" }}
                />
                {/* Route 4 - Purple */}
                <path 
                  d="M200,380 Q300,300 400,350 T600,280 Q700,250 750,320" 
                  stroke="#7c3aed" 
                  strokeWidth="2" 
                  fill="none" 
                  strokeLinecap="round"
                  className="animate-draw-route"
                  style={{ animationDelay: "1.5s" }}
                />
                
                {/* Start markers */}
                <circle cx="100" cy="300" r="6" fill="#3b82f6" className="animate-pulse-marker" />
                <circle cx="150" cy="350" r="6" fill="#FC4C02" className="animate-pulse-marker" style={{ animationDelay: "0.5s" }} />
                <circle cx="80" cy="250" r="5" fill="#059669" className="animate-pulse-marker" style={{ animationDelay: "1s" }} />
                <circle cx="200" cy="380" r="5" fill="#7c3aed" className="animate-pulse-marker" style={{ animationDelay: "1.5s" }} />
              </svg>

              {/* Stats overlay */}
              <div className="absolute top-6 left-6 right-6 flex items-start justify-between pointer-events-none">
                <div className="bg-card/80 backdrop-blur-md rounded-xl border border-border/50 p-4 shadow-xl">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Total Distance</div>
                  <div className="font-serif text-2xl text-foreground">2,847.3 km</div>
                </div>
                  <div className="flex gap-2">
                    <div className="bg-card/80 backdrop-blur-md rounded-lg border border-border/50 px-3 py-2 shadow-xl">
                      <div className="flex items-center gap-2">
                        <Route className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-foreground">156 activities</span>
                      </div>
                    </div>
                  </div>
              </div>

              {/* Cluster marker mockup */}
              <div className="absolute top-1/3 left-1/4 w-10 h-10 rounded-full bg-secondary border-2 border-border flex items-center justify-center text-sm font-medium shadow-xl animate-pulse">
                23
              </div>
              <div className="absolute top-1/2 right-1/3 w-8 h-8 rounded-full bg-secondary border-2 border-border flex items-center justify-center text-xs font-medium shadow-xl animate-pulse" style={{ animationDelay: "0.3s" }}>
                8
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative py-24 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-6 px-4 py-2 border-border/50 rounded-full">
              Features
            </Badge>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal mb-4">
              Built for athletes
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Everything you need to explore and understand your activity history.
            </p>
          </div>

          {/* Features grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature, i) => (
              <div 
                key={i}
                onClick={() => setActiveFeature(i)}
                className={`group relative p-6 rounded-2xl border transition-all duration-300 cursor-pointer ${
                  activeFeature === i 
                    ? 'border-[#FC4C02]/50 bg-[#FC4C02]/5' 
                    : 'border-border/50 bg-card/30 hover:border-border hover:bg-card/50'
                }`}
              >
                <div 
                  className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                    activeFeature === i ? 'bg-[#FC4C02]/20' : 'bg-secondary'
                  }`}
                  style={{ color: activeFeature === i ? feature.color : undefined }}
                >
                  {feature.icon}
                </div>
                <h3 className="font-serif text-xl mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                
                {/* Active indicator */}
                <div className={`absolute top-6 right-6 w-2 h-2 rounded-full transition-all ${
                  activeFeature === i ? 'bg-[#FC4C02] scale-100' : 'bg-transparent scale-0'
                }`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative py-24 px-6 bg-gradient-to-b from-transparent via-card/30 to-transparent">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-6 px-4 py-2 border-border/50 rounded-full">
              How it works
            </Badge>
            <h2 className="font-serif text-4xl sm:text-5xl font-normal mb-4">
              Three steps to glory
            </h2>
          </div>

          <div className="relative">
            {/* Connecting line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-border to-transparent hidden md:block" />

            <div className="space-y-12 md:space-y-0 md:grid md:grid-cols-3 md:gap-8">
              {[
                { step: "01", title: "Connect", description: "Authorize Activity Map to read your activity data. We only request read-only access.", icon: <StravaLogo className="w-6 h-6" /> },
                { step: "02", title: "Load", description: "We fetch your activities and decode the GPS routes. Nothing is stored on our servers.", icon: <Globe className="w-6 h-6" /> },
                { step: "03", title: "Explore", description: "All your activities appear on the map. Filter, click, and discover your training patterns.", icon: <Map className="w-6 h-6" /> }
              ].map((item, i) => (
                <div key={i} className="relative text-center">
                  <div className="inline-flex flex-col items-center">
                    <div className="w-16 h-16 rounded-2xl bg-card border border-border flex items-center justify-center mb-4 shadow-xl relative z-10">
                      <span className="text-[#FC4C02]">{item.icon}</span>
                    </div>
                    <div className="text-[10px] text-[#FC4C02] font-medium tracking-widest mb-2">{item.step}</div>
                    <h3 className="font-serif text-xl mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground max-w-[200px]">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Section */}
      <section className="relative py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="rounded-3xl border border-border/50 bg-card/30 backdrop-blur-sm p-8 md:p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-6">
              <Check className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal mb-4">
              Your data stays yours
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto leading-relaxed">
              We never store your activities, routes, or personal information. Everything is fetched 
              directly from Strava and processed in your browser. When you close the tab, it's gone.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {["No database", "No tracking", "No cookies", "Open source"].map((item, i) => (
                <Badge key={i} variant="outline" className="px-4 py-2 border-green-500/30 bg-green-500/5 text-green-400 rounded-full">
                  <Check className="w-3 h-3 mr-2" />
                  {item}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal mb-6">
            Ready to see your activities?
          </h2>
          <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto">
            Connect your Strava account and start exploring your activity history in seconds.
          </p>
          <Button 
            onClick={onConnect}
            size="lg"
            className="bg-[#FC4C02] hover:bg-[#E04402] text-white font-medium h-14 px-10 text-base gap-3 rounded-2xl shadow-xl shadow-[#FC4C02]/20 hover:shadow-[#FC4C02]/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <StravaLogo className="w-5 h-5" />
            Connect with Strava
            <ArrowRight className="w-4 h-4" />
          </Button>
          <p className="text-xs text-muted-foreground mt-6">
            Powered by Strava • Read-only access • No data stored
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative py-12 px-6 border-t border-border/50">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FC4C02] to-[#E04402] flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="font-serif text-lg">Activity Map</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <a href="https://www.strava.com" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
              Powered by Strava
            </a>
            <span className="opacity-30">•</span>
            <span>Made with care</span>
          </div>
        </div>
      </footer>

      {/* Custom styles */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          25% { transform: translate(20px, -20px) rotate(5deg); }
          50% { transform: translate(-10px, 20px) rotate(-5deg); }
          75% { transform: translate(-20px, -10px) rotate(3deg); }
        }
        
        @keyframes draw-route {
          0% { stroke-dasharray: 0 1000; opacity: 0; }
          10% { opacity: 0.7; }
          100% { stroke-dasharray: 1000 0; opacity: 0.7; }
        }
        
        @keyframes pulse-marker {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.3); opacity: 1; }
        }
        
        :global(.animate-draw-route) {
          animation: draw-route 3s ease-out forwards;
        }
        
        :global(.animate-pulse-marker) {
          animation: pulse-marker 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}

