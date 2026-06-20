import { describe, it, expect } from 'vitest'
import { findMatchingLocation } from '@/lib/geofence'
import type { Location } from '@apotsa/db'

const office: Location = {
  id: 'loc1',
  companyId: 'C1',
  branchId: null,
  name: 'HQ',
  latitude: 28.6139,
  longitude: 77.209,
  radiusMeters: 150,
  createdAt: new Date(),
  updatedAt: new Date(),
}

describe('findMatchingLocation', () => {
  it('matches a point inside the radius', () => {
    expect(findMatchingLocation([office], 28.6139, 77.209)).toEqual(office)
  })

  it('matches a point a few meters away, still inside the radius', () => {
    // ~50m north of the office
    expect(findMatchingLocation([office], 28.61435, 77.209)).toEqual(office)
  })

  it('rejects a point far outside the radius', () => {
    // ~1.1km away
    expect(findMatchingLocation([office], 28.624, 77.209)).toBeNull()
  })

  it('returns null when no locations are registered', () => {
    expect(findMatchingLocation([], 28.6139, 77.209)).toBeNull()
  })
})
