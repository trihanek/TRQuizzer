import './style.css'
import { czechCitiesConfig } from './config.js'
import { cities } from './data/cities.js'
import { CzechCitiesUI } from './CzechCitiesUI.js'
import {
  svgToLatLon,
  haversineDistance,
  calculatePoints,
  shouldRetry,
  getFeedbackMessage,
  latLonToSvg
} from './utils.js'

/**
 * Czech Cities Quiz - Main implementation
 */
export default function initCzechCities(container, onBack) {
  const app = container

  // Build HTML structure
  app.innerHTML = `
    <div class="app map-quiz">
      <header class="header">
        <button id="back-to-menu" class="ghost back-button" type="button">← Back to Menu</button>
        <div>
          <h1>Czech Cities Blind Map</h1>
          <p>Test your knowledge of Czech geography</p>
        </div>
      </header>

      <section class="controls">
        <div class="controls-header">Game settings</div>
        <div class="control-group difficulty-group">
          <label for="difficulty-select">Difficulty</label>
          <select id="difficulty-select">
            <option value="easy">Easy (3 largest cities)</option>
            <option value="medium">Medium (~15 cities)</option>
            <option value="hard">Hard (~30 cities)</option>
            <option value="expert">Expert (50 cities)</option>
          </select>
        </div>
        <div class="control-group">
          <label for="order-select">Prompt order</label>
          <select id="order-select">
            <option value="random">Random</option>
            <option value="sequential">Alphabetical</option>
          </select>
        </div>
        <div class="control-group">
          <button id="start-button" class="primary" type="button">Start new game</button>
          <button id="calibrate-button" class="ghost" type="button">Show All Cities (Calibrate)</button>
        </div>
      </section>

      <section class="prompt-layout">
        <div class="prompt">
          <div class="prompt-text">
            <span class="prompt-label">City to Find</span>
            <strong id="prompt-value">Select difficulty and start the game.</strong>
          </div>
          <div class="attempt-counter">
            Attempt: <strong id="attempt-number">1</strong> of 3
          </div>
          <div class="answer-area">
            <button id="skip-button" class="ghost" type="button">Skip City</button>
            <button id="next-button" class="primary" type="button">Next City</button>
            <button id="end-button" class="ghost" type="button">End game</button>
          </div>
          <div id="feedback" class="feedback"></div>
        </div>
        <aside class="progress-panel">
          <label>Progress</label>
          <div class="stats">
            <span>Completed: <strong id="filled-count">0</strong>/<span id="total-count">0</span></span>
            <span>Remaining: <strong id="remaining-count">0</strong></span>
            <span>Score: <strong id="score-count">0</strong>/<span id="score-total">0</span></span>
            <span>Avg Distance: <strong id="avg-distance">0km</strong></span>
            <span>Time: <strong id="timer-value">00:00</strong></span>
          </div>
        </aside>
      </section>

      <section class="table-wrapper" style="position: relative;">
        <div id="calibration-controls" class="calibration-controls hidden">
          <div class="calibration-header">
            <strong>Calibration Controls</strong>
            <span id="calibration-values" style="font-family: monospace; font-size: 0.85rem; color: #60a5fa;"></span>
          </div>
          <div class="calibration-sliders">
            <div class="slider-group">
              <label>Horizontal Offset (X): <span id="offset-x-value">0.00</span></label>
              <input type="range" id="offset-x-slider" min="-0.3" max="0.3" step="0.01" value="-0.04" />
            </div>
            <div class="slider-group">
              <label>Vertical Offset (Y): <span id="offset-y-value">0.00</span></label>
              <input type="range" id="offset-y-slider" min="-0.3" max="0.3" step="0.01" value="-0.02" />
            </div>
            <div class="slider-group">
              <label>Horizontal Scale (Lon): <span id="scale-lon-value">1.00</span></label>
              <input type="range" id="scale-lon-slider" min="0.7" max="1.3" step="0.01" value="1.0" />
              <small style="color: #94a3b8; font-size: 0.8rem;">Adjusts longitude range (left-right stretch)</small>
            </div>
            <div class="slider-group">
              <label>Vertical Scale (Lat): <span id="scale-lat-value">1.00</span></label>
              <input type="range" id="scale-lat-slider" min="0.7" max="1.3" step="0.01" value="1.0" />
              <small style="color: #94a3b8; font-size: 0.8rem;">Adjusts latitude range (up-down stretch)</small>
            </div>
          </div>
          <button id="copy-offsets-button" class="ghost" style="font-size: 0.85rem;">Copy All Values</button>
        </div>
        <div id="map-container"></div>
      </section>
    </div>
  `

  // Initialize UI
  const ui = new CzechCitiesUI(czechCitiesConfig, cities)
  const mapSvg = ui.buildMap(app)

  // DOM elements
  const backButton = app.querySelector('#back-to-menu')
  const difficultySelect = app.querySelector('#difficulty-select')
  const orderSelect = app.querySelector('#order-select')
  const startButton = app.querySelector('#start-button')
  const calibrateButton = app.querySelector('#calibrate-button')
  const skipButton = app.querySelector('#skip-button')
  const nextButton = app.querySelector('#next-button')
  const endButton = app.querySelector('#end-button')
  const promptValue = app.querySelector('#prompt-value')
  const attemptNumber = app.querySelector('#attempt-number')
  const feedback = app.querySelector('#feedback')
  const filledCount = app.querySelector('#filled-count')
  const remainingCount = app.querySelector('#remaining-count')
  const totalCount = app.querySelector('#total-count')
  const scoreCount = app.querySelector('#score-count')
  const scoreTotal = app.querySelector('#score-total')
  const avgDistanceEl = app.querySelector('#avg-distance')
  const timerValue = app.querySelector('#timer-value')
  const calibrationControls = app.querySelector('#calibration-controls')
  const offsetXSlider = app.querySelector('#offset-x-slider')
  const offsetYSlider = app.querySelector('#offset-y-slider')
  const offsetXValue = app.querySelector('#offset-x-value')
  const offsetYValue = app.querySelector('#offset-y-value')
  const calibrationValues = app.querySelector('#calibration-values')
  const copyOffsetsButton = app.querySelector('#copy-offsets-button')
  const scaleLonSlider = app.querySelector('#scale-lon-slider')
  const scaleLatSlider = app.querySelector('#scale-lat-slider')
  const scaleLonValue = app.querySelector('#scale-lon-value')
  const scaleLatValue = app.querySelector('#scale-lat-value')

  // Store original bounds
  const originalBounds = {
    minLat: 48.35,
    maxLat: 51.25,
    minLon: 11.8,
    maxLon: 19.1
  }

  // State
  let filteredCities = []
  let remaining = new Set()
  let currentCity = null
  let filled = 0
  let gameStarted = false
  let sequentialIndex = 0
  let currentAttempt = 1
  let score = 0
  let scorePossible = 0
  let totalDistance = 0
  let answeredCount = 0
  let timerId = null
  let gameStartTime = null
  let elapsedMs = 0
  let calibrationMode = false

  // Helper functions
  const setFeedback = (message, tone = '') => {
    feedback.textContent = message
    feedback.className = `feedback ${tone}`.trim()
  }

  const updateCounts = () => {
    filledCount.textContent = filled.toString()
    remainingCount.textContent = remaining.size.toString()
    totalCount.textContent = filteredCities.length.toString()
    scoreCount.textContent = score.toString()
    scoreTotal.textContent = scorePossible.toString()
    attemptNumber.textContent = currentAttempt.toString()

    const avgDist = answeredCount > 0 ? totalDistance / answeredCount : 0
    avgDistanceEl.textContent = `${avgDist.toFixed(1)}km`
  }

  const formatElapsed = (durationMs) => {
    const totalSeconds = Math.floor(durationMs / 1000)
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60
    const minuteLabel = hours > 0 ? String(minutes).padStart(2, '0') : String(minutes)
    const secondLabel = String(seconds).padStart(2, '0')
    return hours > 0
      ? `${hours}:${minuteLabel}:${secondLabel}`
      : `${minuteLabel}:${secondLabel}`
  }

  const updateTimerDisplay = () => {
    timerValue.textContent = formatElapsed(elapsedMs)
  }

  const startTimer = () => {
    if (timerId) {
      clearInterval(timerId)
    }
    gameStartTime = Date.now()
    elapsedMs = 0
    updateTimerDisplay()
    timerId = setInterval(() => {
      elapsedMs = Date.now() - gameStartTime
      updateTimerDisplay()
    }, 1000)
  }

  const stopTimer = () => {
    if (timerId) {
      clearInterval(timerId)
      timerId = null
    }
    if (gameStartTime) {
      elapsedMs = Date.now() - gameStartTime
      gameStartTime = null
      updateTimerDisplay()
    }
  }

  const resetTimer = () => {
    if (timerId) {
      clearInterval(timerId)
      timerId = null
    }
    gameStartTime = null
    elapsedMs = 0
    updateTimerDisplay()
  }

  const filterCitiesByDifficulty = () => {
    const difficulty = difficultySelect.value
    const level = czechCitiesConfig.difficultyLevels.find(d => d.value === difficulty)

    if (!level) {
      return cities
    }

    return cities.filter(city => city.population >= level.minPopulation)
  }

  const pickNextCity = () => {
    const remainingArray = Array.from(remaining)
    if (!remainingArray.length) {
      currentCity = null
      promptValue.textContent = 'All cities found! Great work!'
      setFeedback('Game complete! Final stats above.', 'success')
      ui.disableClicking()
      nextButton.disabled = true
      skipButton.disabled = true
      stopTimer()
      return
    }

    if (orderSelect.value === 'sequential') {
      // Sort alphabetically
      const ordered = filteredCities
        .filter(city => remaining.has(city.id))
        .sort((a, b) => a.name.localeCompare(b.name))

      if (ordered.length > 0) {
        currentCity = ordered[0]
      } else {
        currentCity = null
      }
    } else {
      // Random selection
      const cityId = remainingArray[Math.floor(Math.random() * remainingArray.length)]
      currentCity = filteredCities.find(city => city.id === cityId)
    }

    if (currentCity) {
      promptValue.textContent = `Where is ${currentCity.name}?`
      currentAttempt = 1
      updateCounts()
      ui.clearUserPins()
      ui.clearActualLocation()
      ui.enableClicking()
      nextButton.disabled = true
      nextButton.style.display = 'none'
      skipButton.disabled = false
      setFeedback('Click on the map to place your guess.')
    }
  }

  const handleMapClick = (event) => {
    if (!gameStarted || !currentCity) {
      return
    }

    // Get SVG coordinates
    const { x, y } = ui.getSvgCoordinates(event)

    // Convert to lat/lon
    const { lat, lon } = svgToLatLon(x, y, czechCitiesConfig.mapBounds)

    // Calculate distance
    const distance = haversineDistance(lat, lon, currentCity.lat, currentCity.lon)

    // Calculate points
    const points = calculatePoints(distance, currentAttempt)

    // Place user pin
    ui.placeUserPin(x, y, currentAttempt)

    // Always show actual location (per user preference)
    if (!ui.actualLocationMarker) {
      ui.showActualLocation(currentCity)
    }

    // Draw distance line
    const actualCoords = latLonToSvg(currentCity.lat, currentCity.lon, czechCitiesConfig.mapBounds)
    ui.drawDistanceLine(x, y, actualCoords.x, actualCoords.y)

    // Update stats
    totalDistance += distance
    answeredCount++

    if (points === null) {
      // Too far, allow retry
      const attemptsLeft = 3 - currentAttempt
      setFeedback(getFeedbackMessage(distance, points, currentAttempt, attemptsLeft), 'retry')
      currentAttempt++

      if (currentAttempt > 3) {
        // Out of attempts
        scorePossible += 3
        remaining.delete(currentCity.id)
        filled++
        setFeedback(`${distance.toFixed(1)}km away - Out of attempts. 0 points.`, 'error')
        ui.disableClicking()
        nextButton.disabled = false
        nextButton.style.display = 'inline-block'
        skipButton.disabled = true
      }
    } else {
      // Got points (or 0 on final attempt)
      score += points
      scorePossible += 3
      remaining.delete(currentCity.id)
      filled++

      const tone = points === 3 ? 'success' : points > 0 ? 'partial' : 'error'
      setFeedback(getFeedbackMessage(distance, points, currentAttempt, 0), tone)

      ui.disableClicking()
      nextButton.disabled = false
      nextButton.style.display = 'inline-block'
      skipButton.disabled = true
    }

    updateCounts()
  }

  const skipCity = () => {
    if (!gameStarted || !currentCity) {
      return
    }

    scorePossible += 3
    remaining.delete(currentCity.id)
    filled++

    // Show actual location
    ui.showActualLocation(currentCity)

    setFeedback(`Skipped. ${currentCity.name} revealed on map.`, 'warning')

    ui.disableClicking()
    nextButton.disabled = false
    nextButton.style.display = 'inline-block'
    skipButton.disabled = true

    updateCounts()
  }

  const startGame = () => {
    filteredCities = filterCitiesByDifficulty()
    remaining = new Set(filteredCities.map(city => city.id))
    filled = 0
    score = 0
    scorePossible = 0
    totalDistance = 0
    answeredCount = 0
    sequentialIndex = 0
    gameStarted = true

    ui.reset()
    updateCounts()
    startTimer()

    startButton.disabled = true
    difficultySelect.disabled = true
    orderSelect.disabled = true
    endButton.disabled = false
    skipButton.disabled = false

    setFeedback('Game started! Click on the map to place your guesses.')
    pickNextCity()
  }

  const endGame = () => {
    if (!gameStarted) {
      return
    }

    gameStarted = false
    stopTimer()

    ui.disableClicking()
    startButton.disabled = false
    difficultySelect.disabled = false
    orderSelect.disabled = false
    endButton.disabled = true
    skipButton.disabled = true
    nextButton.disabled = true

    setFeedback('Game ended. See your final stats above.', 'warning')
  }

  // Event listeners
  backButton.addEventListener('click', () => {
    if (timerId) {
      clearInterval(timerId)
    }
    onBack()
  })

  startButton.addEventListener('click', startGame)
  skipButton.addEventListener('click', skipCity)
  endButton.addEventListener('click', endGame)

  calibrateButton.addEventListener('click', () => {
    calibrationMode = !calibrationMode
    if (calibrationMode) {
      ui.showAllCitiesForCalibration()
      calibrateButton.textContent = 'Hide Cities'
      calibrationControls.classList.remove('hidden')
      setFeedback('Calibration mode: Adjust sliders to align cities with borders.', 'warning')
      updateCalibrationDisplay()
    } else {
      ui.clearCalibration()
      calibrateButton.textContent = 'Show All Cities (Calibrate)'
      calibrationControls.classList.add('hidden')
      setFeedback('Calibration mode off.')
    }
  })

  // Real-time calibration adjustment
  const updateCitiesWithOffset = () => {
    const offsetX = parseFloat(offsetXSlider.value)
    const offsetY = parseFloat(offsetYSlider.value)
    const scaleLon = parseFloat(scaleLonSlider.value)
    const scaleLat = parseFloat(scaleLatSlider.value)

    // Calculate adjusted bounds based on scale
    const lonCenter = (originalBounds.minLon + originalBounds.maxLon) / 2
    const latCenter = (originalBounds.minLat + originalBounds.maxLat) / 2
    const lonRange = (originalBounds.maxLon - originalBounds.minLon) * scaleLon
    const latRange = (originalBounds.maxLat - originalBounds.minLat) * scaleLat

    // Update the MAP_BOUNDS temporarily
    czechCitiesConfig.mapBounds.offsetX = offsetX
    czechCitiesConfig.mapBounds.offsetY = offsetY
    czechCitiesConfig.mapBounds.minLon = lonCenter - lonRange / 2
    czechCitiesConfig.mapBounds.maxLon = lonCenter + lonRange / 2
    czechCitiesConfig.mapBounds.minLat = latCenter - latRange / 2
    czechCitiesConfig.mapBounds.maxLat = latCenter + latRange / 2

    // Redraw all cities
    ui.clearCalibration()
    ui.showAllCitiesForCalibration()

    updateCalibrationDisplay()
  }

  const updateCalibrationDisplay = () => {
    const offsetX = parseFloat(offsetXSlider.value)
    const offsetY = parseFloat(offsetYSlider.value)
    const scaleLon = parseFloat(scaleLonSlider.value)
    const scaleLat = parseFloat(scaleLatSlider.value)

    offsetXValue.textContent = offsetX.toFixed(2)
    offsetYValue.textContent = offsetY.toFixed(2)
    scaleLonValue.textContent = scaleLon.toFixed(2)
    scaleLatValue.textContent = scaleLat.toFixed(2)

    calibrationValues.textContent = `X:${offsetX.toFixed(2)} Y:${offsetY.toFixed(2)} ScaleLon:${scaleLon.toFixed(2)} ScaleLat:${scaleLat.toFixed(2)}`
  }

  offsetXSlider.addEventListener('input', updateCitiesWithOffset)
  offsetYSlider.addEventListener('input', updateCitiesWithOffset)
  scaleLonSlider.addEventListener('input', updateCitiesWithOffset)
  scaleLatSlider.addEventListener('input', updateCitiesWithOffset)

  copyOffsetsButton.addEventListener('click', () => {
    const offsetX = parseFloat(offsetXSlider.value)
    const offsetY = parseFloat(offsetYSlider.value)
    const scaleLon = parseFloat(scaleLonSlider.value)
    const scaleLat = parseFloat(scaleLatSlider.value)

    const lonCenter = (originalBounds.minLon + originalBounds.maxLon) / 2
    const latCenter = (originalBounds.minLat + originalBounds.maxLat) / 2
    const lonRange = (originalBounds.maxLon - originalBounds.minLon) * scaleLon
    const latRange = (originalBounds.maxLat - originalBounds.minLat) * scaleLat

    const text = `minLat: ${(latCenter - latRange / 2).toFixed(2)},
maxLat: ${(latCenter + latRange / 2).toFixed(2)},
minLon: ${(lonCenter - lonRange / 2).toFixed(2)},
maxLon: ${(lonCenter + lonRange / 2).toFixed(2)},
offsetX: ${offsetX.toFixed(2)},
offsetY: ${offsetY.toFixed(2)}`

    navigator.clipboard.writeText(text).then(() => {
      setFeedback('All values copied! Update utils.js MAP_BOUNDS.', 'success')
    }).catch(() => {
      console.log('Copy these values:\n' + text)
      setFeedback('Check console for values to copy', 'warning')
    })
  })

  nextButton.addEventListener('click', () => {
    pickNextCity()
  })

  if (mapSvg) {
    mapSvg.addEventListener('click', handleMapClick)
  }

  // Initialize
  updateCounts()
  resetTimer()
  startButton.disabled = false
  endButton.disabled = true
  skipButton.disabled = true
  nextButton.disabled = true
  nextButton.style.display = 'none'

  // Return cleanup function
  return {
    destroy: () => {
      if (timerId) {
        clearInterval(timerId)
      }
      if (mapSvg) {
        mapSvg.removeEventListener('click', handleMapClick)
      }
    }
  }
}
