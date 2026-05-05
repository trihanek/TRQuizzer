import { latLonToSvg } from './utils.js'
import mapSvgContent from './data/map.svg?raw'

/**
 * Czech Cities UI - Map visualization and interaction
 */
export class CzechCitiesUI {
  constructor(config, cities) {
    this.config = config
    this.cities = cities
    this.mapContainer = null
    this.mapSvg = null
    this.userPins = []
    this.actualLocationMarker = null
    this.distanceLine = null
  }

  /**
   * Build the interactive map
   */
  buildMap(container) {
    this.mapContainer = container.querySelector('#map-container')

    if (!this.mapContainer) {
      console.error('Map container not found')
      return
    }

    // Insert SVG map
    this.mapContainer.innerHTML = mapSvgContent
    this.mapSvg = this.mapContainer.querySelector('svg')

    if (!this.mapSvg) {
      console.error('SVG not found in map container')
      return
    }

    // Set viewBox to match dimensions for proper scaling
    this.mapSvg.setAttribute('viewBox', `0 0 ${this.config.mapBounds.width} ${this.config.mapBounds.height}`)

    // Style the SVG for dark theme and interactivity
    this.mapSvg.style.width = '100%'
    this.mapSvg.style.height = 'auto'
    this.mapSvg.style.maxWidth = '100%'
    this.mapSvg.style.display = 'block'
    this.mapSvg.style.margin = '0 auto'
    this.mapSvg.style.cursor = 'crosshair'
    this.mapSvg.style.filter = 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3))'

    // Darken the map colors for dark theme
    const rects = this.mapSvg.querySelectorAll('rect[fill="#e0e0e0"]')
    rects.forEach(rect => {
      rect.setAttribute('fill', '#1e293b')
    })

    const paths = this.mapSvg.querySelectorAll('path')
    paths.forEach(path => {
      const fill = path.getAttribute('fill')
      if (fill && fill !== 'none') {
        path.setAttribute('fill', '#0f172a')
      }
      const stroke = path.getAttribute('stroke')
      if (stroke) {
        path.setAttribute('stroke', '#475569')
      }
    })

    return this.mapSvg
  }

  /**
   * Place user's pin on the map
   */
  placeUserPin(x, y, attemptNumber) {
    // Create pin circle
    const pin = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    pin.setAttribute('cx', x)
    pin.setAttribute('cy', y)
    pin.setAttribute('r', '8')
    pin.setAttribute('fill', '#3b82f6')
    pin.setAttribute('stroke', '#ffffff')
    pin.setAttribute('stroke-width', '2')
    pin.classList.add('user-pin')
    pin.dataset.attempt = attemptNumber

    // Add attempt number label
    const label = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    label.setAttribute('x', x)
    label.setAttribute('y', y - 12)
    label.setAttribute('text-anchor', 'middle')
    label.setAttribute('fill', '#ffffff')
    label.setAttribute('font-size', '12')
    label.setAttribute('font-weight', 'bold')
    label.textContent = attemptNumber
    label.classList.add('user-pin-label')

    this.mapSvg.appendChild(pin)
    this.mapSvg.appendChild(label)

    this.userPins.push({ pin, label, x, y })
  }

  /**
   * Show actual city location
   */
  showActualLocation(city) {
    const { x, y } = latLonToSvg(city.lat, city.lon, this.config.mapBounds)

    // Create green marker for actual location
    const marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    marker.setAttribute('cx', x)
    marker.setAttribute('cy', y)
    marker.setAttribute('r', '10')
    marker.setAttribute('fill', '#10b981')
    marker.setAttribute('stroke', '#ffffff')
    marker.setAttribute('stroke-width', '3')
    marker.classList.add('actual-location')

    // Add city name label
    const label = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    label.setAttribute('x', x)
    label.setAttribute('y', y + 25)
    label.setAttribute('text-anchor', 'middle')
    label.setAttribute('fill', '#10b981')
    label.setAttribute('font-size', '14')
    label.setAttribute('font-weight', 'bold')
    label.textContent = city.name
    label.classList.add('actual-location-label')

    this.mapSvg.appendChild(marker)
    this.mapSvg.appendChild(label)

    this.actualLocationMarker = { marker, label, x, y }
  }

  /**
   * Draw line from user's pin to actual location
   */
  drawDistanceLine(userX, userY, actualX, actualY) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    line.setAttribute('x1', userX)
    line.setAttribute('y1', userY)
    line.setAttribute('x2', actualX)
    line.setAttribute('y2', actualY)
    line.setAttribute('stroke', '#ef4444')
    line.setAttribute('stroke-width', '2')
    line.setAttribute('stroke-dasharray', '5,5')
    line.classList.add('distance-line')

    // Insert line before pins (z-index)
    if (this.mapSvg.firstChild) {
      this.mapSvg.insertBefore(line, this.mapSvg.firstChild.nextSibling)
    } else {
      this.mapSvg.appendChild(line)
    }

    this.distanceLine = line
  }

  /**
   * Clear user pins for next question (but keep actual location visible)
   */
  clearUserPins() {
    this.userPins.forEach(({ pin, label }) => {
      pin.remove()
      label.remove()
    })
    this.userPins = []

    if (this.distanceLine) {
      this.distanceLine.remove()
      this.distanceLine = null
    }
  }

  /**
   * Clear actual location marker (when moving to next city)
   */
  clearActualLocation() {
    if (this.actualLocationMarker) {
      this.actualLocationMarker.marker.remove()
      this.actualLocationMarker.label.remove()
      this.actualLocationMarker = null
    }
  }

  /**
   * Reset entire map (clear all markers)
   */
  reset() {
    this.clearUserPins()
    this.clearActualLocation()
  }

  /**
   * Debug: Show all cities on map for calibration
   */
  showAllCitiesForCalibration() {
    this.cities.forEach(city => {
      const { x, y } = latLonToSvg(city.lat, city.lon, this.config.mapBounds)

      // Small dot for the city
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      dot.setAttribute('cx', x)
      dot.setAttribute('cy', y)
      dot.setAttribute('r', '3')
      dot.setAttribute('fill', '#ef4444')
      dot.setAttribute('stroke', '#ffffff')
      dot.setAttribute('stroke-width', '1')
      dot.classList.add('calibration-dot')

      // City name label
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text')
      label.setAttribute('x', x + 5)
      label.setAttribute('y', y - 5)
      label.setAttribute('fill', '#ef4444')
      label.setAttribute('font-size', '10')
      label.textContent = city.name
      label.classList.add('calibration-label')

      this.mapSvg.appendChild(dot)
      this.mapSvg.appendChild(label)
    })
  }

  /**
   * Clear calibration markers
   */
  clearCalibration() {
    this.mapSvg.querySelectorAll('.calibration-dot, .calibration-label').forEach(el => el.remove())
  }

  /**
   * Get SVG click coordinates
   */
  getSvgCoordinates(event) {
    const rect = this.mapSvg.getBoundingClientRect()
    const scaleX = this.mapSvg.viewBox.baseVal.width / rect.width
    const scaleY = this.mapSvg.viewBox.baseVal.height / rect.height

    const x = (event.clientX - rect.left) * scaleX
    const y = (event.clientY - rect.top) * scaleY

    return { x, y }
  }

  /**
   * Enable map clicking
   */
  enableClicking() {
    if (this.mapSvg) {
      this.mapSvg.style.cursor = 'crosshair'
      this.mapSvg.style.pointerEvents = 'auto'
    }
  }

  /**
   * Disable map clicking
   */
  disableClicking() {
    if (this.mapSvg) {
      this.mapSvg.style.cursor = 'not-allowed'
      this.mapSvg.style.pointerEvents = 'none'
    }
  }
}
