import type { Location } from '@apotsa/db'

// Haversine distance in meters between two lat/lng points.
function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/** Returns the first registered location the given coordinates fall within, or null. */
export function findMatchingLocation(
  locations: Location[],
  latitude: number,
  longitude: number
): Location | null {
  for (const loc of locations) {
    if (distanceMeters(latitude, longitude, loc.latitude, loc.longitude) <= loc.radiusMeters) {
      return loc
    }
  }
  return null
}
