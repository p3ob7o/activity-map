import * as fs from 'fs'
import * as path from 'path'

// Types
interface TrackPoint {
  lat: number
  lon: number
  ele: number
  time: string
}

interface Activity {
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

// Haversine formula to calculate distance between two points in meters
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000 // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180
  const φ2 = (lat2 * Math.PI) / 180
  const Δφ = ((lat2 - lat1) * Math.PI) / 180
  const Δλ = ((lon2 - lon1) * Math.PI) / 180

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c
}

// Google Polyline encoding algorithm
function encodePolyline(points: Array<{ lat: number; lon: number }>): string {
  let encoded = ''
  let prevLat = 0
  let prevLon = 0

  for (const point of points) {
    const lat = Math.round(point.lat * 1e5)
    const lon = Math.round(point.lon * 1e5)

    encoded += encodeSignedNumber(lat - prevLat)
    encoded += encodeSignedNumber(lon - prevLon)

    prevLat = lat
    prevLon = lon
  }

  return encoded
}

function encodeSignedNumber(num: number): string {
  let sgn_num = num << 1
  if (num < 0) {
    sgn_num = ~sgn_num
  }
  return encodeNumber(sgn_num)
}

function encodeNumber(num: number): string {
  let encoded = ''
  while (num >= 0x20) {
    encoded += String.fromCharCode((0x20 | (num & 0x1f)) + 63)
    num >>= 5
  }
  encoded += String.fromCharCode(num + 63)
  return encoded
}

// Simplify points using Douglas-Peucker algorithm (simplified version)
function simplifyPoints(points: Array<{ lat: number; lon: number }>, targetCount: number): Array<{ lat: number; lon: number }> {
  if (points.length <= targetCount) return points
  
  const step = Math.max(1, Math.floor(points.length / targetCount))
  const simplified: Array<{ lat: number; lon: number }> = []
  
  for (let i = 0; i < points.length; i += step) {
    simplified.push(points[i])
  }
  
  // Always include the last point
  if (simplified[simplified.length - 1] !== points[points.length - 1]) {
    simplified.push(points[points.length - 1])
  }
  
  return simplified
}

// Parse GPX file
function parseGPX(content: string): { name: string; type: string; points: TrackPoint[] } {
  // Extract name
  const nameMatch = content.match(/<name>([^<]+)<\/name>/)
  const name = nameMatch ? nameMatch[1] : 'Unnamed Ride'
  
  // Extract type
  const typeMatch = content.match(/<type>([^<]+)<\/type>/)
  const type = typeMatch ? typeMatch[1] : 'cycling'
  
  // Extract track points
  const points: TrackPoint[] = []
  const trkptRegex = /<trkpt\s+lat="([^"]+)"\s+lon="([^"]+)"[^>]*>[\s\S]*?<ele>([^<]+)<\/ele>[\s\S]*?<time>([^<]+)<\/time>[\s\S]*?<\/trkpt>/g
  
  let match
  while ((match = trkptRegex.exec(content)) !== null) {
    points.push({
      lat: parseFloat(match[1]),
      lon: parseFloat(match[2]),
      ele: parseFloat(match[3]),
      time: match[4]
    })
  }
  
  return { name, type, points }
}

// Calculate activity stats from track points
function calculateStats(points: TrackPoint[]): {
  distance: number
  moving_time: number
  total_elevation_gain: number
  average_speed: number
  max_speed: number
} {
  if (points.length < 2) {
    return { distance: 0, moving_time: 0, total_elevation_gain: 0, average_speed: 0, max_speed: 0 }
  }
  
  let distance = 0
  let elevationGain = 0
  let maxSpeed = 0
  
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]
    const curr = points[i]
    
    // Calculate distance
    const segmentDistance = haversineDistance(prev.lat, prev.lon, curr.lat, curr.lon)
    distance += segmentDistance
    
    // Calculate elevation gain (only positive changes)
    const elevChange = curr.ele - prev.ele
    if (elevChange > 0) {
      elevationGain += elevChange
    }
    
    // Calculate speed for this segment
    const timeDiff = (new Date(curr.time).getTime() - new Date(prev.time).getTime()) / 1000
    if (timeDiff > 0) {
      const speed = segmentDistance / timeDiff
      if (speed > maxSpeed && speed < 50) { // Cap at 50 m/s to filter GPS errors
        maxSpeed = speed
      }
    }
  }
  
  // Calculate total time
  const startTime = new Date(points[0].time).getTime()
  const endTime = new Date(points[points.length - 1].time).getTime()
  const movingTime = (endTime - startTime) / 1000 // in seconds
  
  // Calculate average speed
  const averageSpeed = movingTime > 0 ? distance / movingTime : 0
  
  return {
    distance: Math.round(distance),
    moving_time: Math.round(movingTime),
    total_elevation_gain: Math.round(elevationGain),
    average_speed: parseFloat(averageSpeed.toFixed(2)),
    max_speed: parseFloat(maxSpeed.toFixed(2))
  }
}

// Process a single GPX file
function processGPXFile(filePath: string): Activity | null {
  try {
    const content = fs.readFileSync(filePath, 'utf-8')
    const { name, type, points } = parseGPX(content)
    
    if (points.length < 2) {
      console.log(`  Skipping ${path.basename(filePath)} - not enough points`)
      return null
    }
    
    const stats = calculateStats(points)
    
    // Simplify points for polyline (target ~150 points for good detail)
    const simplifiedPoints = simplifyPoints(
      points.map(p => ({ lat: p.lat, lon: p.lon })),
      150
    )
    const polyline = encodePolyline(simplifiedPoints)
    
    // Extract ID from filename
    const id = parseInt(path.basename(filePath, '.gpx'))
    
    const activity: Activity = {
      id,
      name,
      distance: stats.distance,
      moving_time: stats.moving_time,
      total_elevation_gain: stats.total_elevation_gain,
      start_date: points[0].time,
      start_latlng: [points[0].lat, points[0].lon],
      end_latlng: [points[points.length - 1].lat, points[points.length - 1].lon],
      map: {
        summary_polyline: polyline
      },
      type: 'Ride',
      sport_type: 'Ride',
      average_speed: stats.average_speed,
      max_speed: stats.max_speed
    }
    
    return activity
  } catch (error) {
    console.error(`  Error processing ${filePath}:`, error)
    return null
  }
}

// Main function
async function main() {
  const demoActivitiesDir = path.join(process.cwd(), 'demo-activities')
  const outputFile = path.join(process.cwd(), 'lib', 'demo-data.ts')
  
  console.log('🚴 GPX to Demo Data Converter')
  console.log('============================')
  console.log(`Reading GPX files from: ${demoActivitiesDir}`)
  
  // Get all GPX files
  const files = fs.readdirSync(demoActivitiesDir)
    .filter(f => f.endsWith('.gpx'))
    .sort((a, b) => {
      // Sort by ID (filename) descending for most recent first
      const idA = parseInt(a.replace('.gpx', ''))
      const idB = parseInt(b.replace('.gpx', ''))
      return idB - idA
    })
  
  console.log(`Found ${files.length} GPX files\n`)
  
  const activities: Activity[] = []
  
  for (const file of files) {
    const filePath = path.join(demoActivitiesDir, file)
    console.log(`Processing: ${file}`)
    
    const activity = processGPXFile(filePath)
    if (activity) {
      activities.push(activity)
      console.log(`  ✓ ${activity.name} - ${(activity.distance / 1000).toFixed(1)}km, ${Math.floor(activity.moving_time / 60)}min`)
    }
  }
  
  console.log(`\n✅ Successfully processed ${activities.length} activities`)
  
  // Generate the TypeScript file
  const output = `// Demo data for testing the app without Strava authentication
// Generated from GPX files on ${new Date().toISOString().split('T')[0]}

export const demoUser = {
  id: 12345,
  firstname: "Paolo",
  lastname: "Belcastro",
  profile: "/placeholder-user.jpg",
  city: "Vienna",
  state: "Vienna",
  country: "Austria",
}

export const demoActivities = ${JSON.stringify(activities, null, 2).replace(/"(\w+)":/g, '$1:')}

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
`
  
  fs.writeFileSync(outputFile, output)
  console.log(`\n📝 Written to: ${outputFile}`)
  
  // Summary stats
  const totalDistance = activities.reduce((sum, a) => sum + a.distance, 0)
  const totalTime = activities.reduce((sum, a) => sum + a.moving_time, 0)
  const totalElevation = activities.reduce((sum, a) => sum + a.total_elevation_gain, 0)
  
  console.log('\n📊 Summary:')
  console.log(`   Total Distance: ${(totalDistance / 1000).toFixed(1)} km`)
  console.log(`   Total Time: ${Math.floor(totalTime / 3600)}h ${Math.floor((totalTime % 3600) / 60)}m`)
  console.log(`   Total Elevation: ${totalElevation} m`)
}

main().catch(console.error)

