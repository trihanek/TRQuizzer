/**
 * Utility functions for Czech Cities quiz
 * Handles coordinate conversion and distance calculation
 */

// Czech Republic geographic bounds
// Calibrated values to match the Wikimedia location map SVG
export const MAP_BOUNDS = {
  minLat: 48.31,
  maxLat: 51.29,
  minLon: 11.69,
  maxLon: 19.21,
  width: 1004.4976,   // Actual SVG width from Wikimedia map
  height: 611.14276,  // Actual SVG height from Wikimedia map
  offsetX: 0.00,
  offsetY: 0.00
}

/**
 * Convert latitude/longitude to SVG x/y coordinates
 */
export function latLonToSvg(lat, lon, bounds = MAP_BOUNDS) {
  const xRaw = ((lon - bounds.minLon) / (bounds.maxLon - bounds.minLon)) * bounds.width
  const yRaw = ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * bounds.height

  // Apply offset if defined
  const xOffset = bounds.offsetX ? bounds.width * bounds.offsetX : 0
  const yOffset = bounds.offsetY ? bounds.height * bounds.offsetY : 0

  return {
    x: xRaw + xOffset,
    y: yRaw + yOffset
  }
}

/**
 * Convert SVG x/y coordinates to latitude/longitude
 */
export function svgToLatLon(x, y, bounds = MAP_BOUNDS) {
  // Remove offset if defined
  const xOffset = bounds.offsetX ? bounds.width * bounds.offsetX : 0
  const yOffset = bounds.offsetY ? bounds.height * bounds.offsetY : 0

  const xAdjusted = x - xOffset
  const yAdjusted = y - yOffset

  const lon = (xAdjusted / bounds.width) * (bounds.maxLon - bounds.minLon) + bounds.minLon
  const lat = bounds.maxLat - (yAdjusted / bounds.height) * (bounds.maxLat - bounds.minLat)
  return { lat, lon }
}

/**
 * Calculate distance between two lat/lon points using Haversine formula
 * Returns distance in kilometers
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371 // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

/**
 * Calculate points based on distance and attempt number
 * Returns points earned (3, 2, 1, or null for retry)
 */
export function calculatePoints(distanceKm, attemptNumber) {
  // Attempt 1 scoring (most generous)
  if (attemptNumber === 1) {
    if (distanceKm < 10) return 3   // Perfect
    if (distanceKm < 25) return 2   // Good
    if (distanceKm < 50) return 1   // Fair
    return null                      // Too far, allow retry
  }

  // Attempt 2 scoring (stricter)
  if (attemptNumber === 2) {
    if (distanceKm < 10) return 2   // Good
    if (distanceKm < 25) return 1   // Fair
    return null                      // Too far, allow retry
  }

  // Attempt 3 scoring (strictest)
  if (attemptNumber === 3) {
    if (distanceKm < 10) return 1   // Fair
    return 0                         // Too far, no more retries
  }

  return 0
}

/**
 * Determine if user should retry
 */
export function shouldRetry(distanceKm, attemptNumber) {
  if (attemptNumber === 1 && distanceKm >= 50) return true
  if (attemptNumber === 2 && distanceKm >= 25) return true
  return false
}

/**
 * Get feedback message based on distance and points
 */
export function getFeedbackMessage(distanceKm, points, attemptNumber, attemptsLeft) {
  const distanceText = `${distanceKm.toFixed(1)}km away`

  if (points === null) {
    return `${distanceText} - Too far! Try again. (${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} left)`
  }

  if (points === 0) {
    return `${distanceText} - Out of attempts. 0 points.`
  }

  if (points === 3) {
    return `${distanceText} - Perfect! +3 points ✓`
  }

  if (points === 2) {
    return `${distanceText} - Good! +2 points ○`
  }

  if (points === 1) {
    return `${distanceText} - Fair. +1 point ~`
  }

  return `${distanceText}`
}
