import './style.css'
import { periodicTableConfig } from './config.js'
import { elements } from './data/elements.js'
import { elementDetails } from './data/elementDetails.js'
import { elementNamesCs } from './data/elementNamesCs.js'
import { PeriodicTableUI } from './PeriodicTableUI.js'
import { normalizeText, formatValue, buildWikiUrl } from '../../core/utils.js'

/**
 * Periodic Table Quiz - Main implementation
 * This creates the full periodic table quiz interface
 */
export default function initPeriodicTable(container, onBack) {
  const app = container

  // Build HTML structure
  app.innerHTML = `
    <div class="app">
      <header class="header">
        <button id="back-to-menu" class="ghost back-button" type="button">← Back to Menu</button>
        <div>
          <h1>Periodic Table Quiz</h1>
          <p>Learn the periodic table.</p>
        </div>
      </header>

      <section class="controls">
        <div class="controls-header">Game settings</div>
        <div class="control-group">
          <label for="language-select">Language</label>
          <select id="language-select"></select>
        </div>
        <div class="control-group">
          <label for="reveal-select">Prompt With</label>
          <select id="reveal-select"></select>
        </div>
        <div class="control-group">
          <label for="answer-select">Answer With</label>
          <select id="answer-select"></select>
        </div>
        <div class="control-group">
          <label for="order-select">Prompt order</label>
          <select id="order-select">
            <option value="random">Random</option>
            <option value="sequential">Atomic number</option>
          </select>
        </div>
        <div class="control-group">
          <label class="checkbox">
            <input id="highlight-toggle" type="checkbox" checked />
            Show element location
          </label>
          <label class="checkbox">
            <input id="atomic-toggle" type="checkbox" />
            Show atomic numbers
          </label>
          <button id="start-button" class="primary" type="button">Start new game</button>
        </div>
      </section>

      <section class="prompt-layout">
        <div class="prompt">
          <div class="prompt-text">
            <span class="prompt-label">Prompt</span>
            <strong id="prompt-value">Press start new game to begin.</strong>
          </div>
          <div class="answer-area">
            <input id="text-answer" type="text" placeholder="" autocomplete="off" />
            <div id="location-input" class="location-input hidden">
              <select id="row-select"></select>
              <select id="column-select"></select>
            </div>
            <button id="submit-button">Submit</button>
            <button id="skip-button" class="ghost" type="button">Skip</button>
            <button id="end-button" class="ghost" type="button">End game</button>
            <button id="replay-button" class="primary" type="button">Replay game</button>
          </div>
          <div class="attempts">Attempts left: <strong id="attempts-left">3</strong></div>
          <div id="feedback" class="feedback"></div>
        </div>
        <aside class="progress-panel">
          <label>Progress</label>
          <div class="stats">
            <span>Filled: <strong id="filled-count">0</strong>/118</span>
            <span>Mistakes: <strong id="mistake-count">0</strong></span>
            <span>Remaining: <strong id="remaining-count">118</strong></span>
            <span>Score: <strong id="score-count">0</strong>/<span id="score-total">0</span></span>
            <span>Time: <strong id="timer-value">00:00</strong></span>
          </div>
        </aside>
      </section>

      <section class="table-wrapper">
        <div class="table-actions">
          <button id="reveal-button" class="ghost" type="button">Reveal table</button>
          <button id="refresh-button" class="ghost" type="button">Refresh table</button>
        </div>
        <div id="info-card" class="info-card hidden">
          <div class="info-header">
            <div>
              <span id="info-symbol" class="info-symbol"></span>
              <span id="info-name" class="info-name"></span>
            </div>
            <div class="info-actions">
              <a id="info-link" class="info-link" href="" target="_blank" rel="noreferrer">Wikipedia</a>
              <button id="info-close" class="ghost" type="button" title="Close">X</button>
            </div>
          </div>
          <div id="info-media" class="info-media hidden">
            <img id="info-image" alt="" />
            <div id="info-image-credit" class="info-credit"></div>
          </div>
          <div id="info-summary" class="info-summary"></div>
          <div class="info-body">
            <div><strong>Atomic number:</strong> <span id="info-number"></span></div>
            <div><strong>Category:</strong> <span id="info-category"></span></div>
            <div><strong>Appearance:</strong> <span id="info-appearance"></span></div>
            <div><strong>Phase (STP):</strong> <span id="info-state"></span></div>
            <div><strong>Melting point:</strong> <span id="info-melt"></span></div>
            <div><strong>Boiling point:</strong> <span id="info-boil"></span></div>
            <div><strong>Electronegativity:</strong> <span id="info-electro"></span></div>
            <div><strong>Density:</strong> <span id="info-density"></span></div>
            <div><strong>Common isotopes:</strong> <span id="info-isotopes"></span></div>
            <div><strong>Natural abundance:</strong> <span id="info-occurrence"></span></div>
            <div><strong>Electron config:</strong> <span id="info-config"></span></div>
            <div><strong>Discovery year:</strong> <span id="info-discovery-year"></span></div>
            <div><strong>Discovered by:</strong> <span id="info-discovery"></span></div>
            <div><strong>Named by:</strong> <span id="info-named"></span></div>
          </div>
        </div>
        <div id="table-grid" class="table-grid"></div>
        <div class="table-legend">
          <span><strong>Ln</strong> = Lanthanides (Ce–Lu)</span>
          <span><strong>An</strong> = Actinides (Th–Lr)</span>
        </div>
        <div class="legend-header">
          <h2>Element categories</h2>
          <button id="legend-toggle" class="ghost">Hide legend</button>
        </div>
        <div id="category-legend" class="category-legend">
          <div class="legend-item" data-category="alkali metal"><span class="legend-swatch alkali-metal"></span><span class="legend-label">Alkali metals</span></div>
          <div class="legend-item" data-category="alkaline earth metal"><span class="legend-swatch alkaline-earth"></span><span class="legend-label">Alkaline earth metals</span></div>
          <div class="legend-item" data-category="transition metal"><span class="legend-swatch transition-metal"></span><span class="legend-label">Transition metals</span></div>
          <div class="legend-item" data-category="post-transition metal"><span class="legend-swatch post-transition"></span><span class="legend-label">Post-transition metals</span></div>
          <div class="legend-item" data-category="metalloid"><span class="legend-swatch metalloid"></span><span class="legend-label">Metalloids</span></div>
          <div class="legend-item" data-category="nonmetal"><span class="legend-swatch nonmetal"></span><span class="legend-label">Nonmetals</span></div>
          <div class="legend-item" data-category="halogen"><span class="legend-swatch halogen"></span><span class="legend-label">Halogens</span></div>
          <div class="legend-item" data-category="noble gas"><span class="legend-swatch noble-gas"></span><span class="legend-label">Noble gases</span></div>
          <div class="legend-item" data-category="lanthanide"><span class="legend-swatch lanthanide"></span><span class="legend-label">Lanthanides</span></div>
          <div class="legend-item" data-category="actinide"><span class="legend-swatch actinide"></span><span class="legend-label">Actinides</span></div>
        </div>
      </section>
    </div>
  `

  // Initialize UI
  const ui = new PeriodicTableUI(periodicTableConfig, elements)
  const elementCells = ui.buildGrid(app)
  const elementByNumber = new Map(elements.map((el) => [el.number, el]))

  // DOM elements
  const backButton = app.querySelector('#back-to-menu')
  const languageSelect = app.querySelector('#language-select')
  const revealSelect = app.querySelector('#reveal-select')
  const answerSelect = app.querySelector('#answer-select')
  const orderSelect = app.querySelector('#order-select')
  const highlightToggle = app.querySelector('#highlight-toggle')
  const atomicToggle = app.querySelector('#atomic-toggle')
  const startButton = app.querySelector('#start-button')
  const submitButton = app.querySelector('#submit-button')
  const skipButton = app.querySelector('#skip-button')
  const endButton = app.querySelector('#end-button')
  const replayButton = app.querySelector('#replay-button')
  const revealButton = app.querySelector('#reveal-button')
  const refreshButton = app.querySelector('#refresh-button')
  const promptValue = app.querySelector('#prompt-value')
  const feedback = app.querySelector('#feedback')
  const textAnswer = app.querySelector('#text-answer')
  const locationInput = app.querySelector('#location-input')
  const rowSelect = app.querySelector('#row-select')
  const columnSelect = app.querySelector('#column-select')
  const filledCount = app.querySelector('#filled-count')
  const mistakeCount = app.querySelector('#mistake-count')
  const remainingCount = app.querySelector('#remaining-count')
  const scoreCount = app.querySelector('#score-count')
  const scoreTotal = app.querySelector('#score-total')
  const attemptsLeftValue = app.querySelector('#attempts-left')
  const timerValue = app.querySelector('#timer-value')
  const legendToggle = app.querySelector('#legend-toggle')
  const categoryLegend = app.querySelector('#category-legend')
  const tableGrid = app.querySelector('#table-grid')
  const infoCard = app.querySelector('#info-card')
  const tableWrapper = app.querySelector('.table-wrapper')

  // Info card elements
  const infoSymbol = app.querySelector('#info-symbol')
  const infoName = app.querySelector('#info-name')
  const infoNumber = app.querySelector('#info-number')
  const infoCategory = app.querySelector('#info-category')
  const infoLink = app.querySelector('#info-link')
  const infoClose = app.querySelector('#info-close')
  const infoMedia = app.querySelector('#info-media')
  const infoImage = app.querySelector('#info-image')
  const infoImageCredit = app.querySelector('#info-image-credit')
  const infoSummary = app.querySelector('#info-summary')
  const infoMelt = app.querySelector('#info-melt')
  const infoBoil = app.querySelector('#info-boil')
  const infoElectro = app.querySelector('#info-electro')
  const infoDensity = app.querySelector('#info-density')
  const infoState = app.querySelector('#info-state')
  const infoAppearance = app.querySelector('#info-appearance')
  const infoConfig = app.querySelector('#info-config')
  const infoDiscovery = app.querySelector('#info-discovery')
  const infoNamed = app.querySelector('#info-named')
  const infoDiscoveryYear = app.querySelector('#info-discovery-year')
  const infoOccurrence = app.querySelector('#info-occurrence')
  const infoIsotopes = app.querySelector('#info-isotopes')

  // State
  let remaining = new Set()
  let currentElement = null
  let mistakes = 0
  let filled = 0
  let gameStarted = false
  let sequentialIndex = 0
  let attemptsLeft = 3
  let score = 0
  let scorePossible = 0
  let missedElements = new Set()
  let tableRevealed = false
  let refreshEnabled = false
  let revealWithMissed = false
  let revealSelectedCell = null
  let timerId = null
  let gameStartTime = null
  let elapsedMs = 0
  let selectedCategory = null
  let currentLanguage = 'en'
  let infoElement = null

  // Helper functions
  const renderSelectOptions = (select, options) => {
    select.innerHTML = ''
    options.forEach((option) => {
      const optionElement = document.createElement('option')
      optionElement.value = option.value
      optionElement.textContent = option.label
      select.appendChild(optionElement)
    })
  }

  const getElementName = (element) => {
    if (currentLanguage === 'cs') {
      return elementNamesCs.get(element.number) ?? element.name
    }
    return element.name
  }

  const getElementNameForLanguage = (element, language) => {
    if (language === 'cs') {
      return elementNamesCs.get(element.number) ?? element.name
    }
    return element.name
  }

  const getLanguageLabel = (language) => {
    return periodicTableConfig.languageOptions.find((option) => option.value === language)?.label ?? language
  }

  const getCategoryLabel = (category) => {
    return periodicTableConfig.categoryLabels[currentLanguage]?.[category] ?? category
  }

  const updateLegendLabels = () => {
    app.querySelectorAll('.legend-item').forEach((item) => {
      const label = item.querySelector('.legend-label')
      const category = item.dataset.category
      if (label && category) {
        label.textContent = getCategoryLabel(category)
      }
    })
  }

  const renderElementCell = (element, cell) => {
    ui.renderElement(element, cell, getElementName)
  }

  const updateLanguage = () => {
    updateLegendLabels()
    if (infoElement && !infoCard.classList.contains('hidden')) {
      infoName.textContent = getElementName(infoElement)
      infoCategory.textContent = getCategoryLabel(infoElement.category)
    }
    if (tableGrid.classList.contains('revealed')) {
      elements.forEach((element) => {
        const cell = elementCells.get(element.number)
        if (cell) {
          renderElementCell(element, cell)
        }
      })
    } else {
      elementCells.forEach((cell, number) => {
        if (cell.classList.contains('filled')) {
          const element = elementByNumber.get(number)
          if (element) {
            renderElementCell(element, cell)
          }
        }
      })
    }
    updatePrompt()
  }

  const renderLocationOptions = () => {
    rowSelect.innerHTML = ''
    columnSelect.innerHTML = ''

    periodicTableConfig.rowOrder.forEach((rowValue) => {
      const optionElement = document.createElement('option')
      optionElement.value = rowValue
      optionElement.textContent = rowValue
      rowSelect.appendChild(optionElement)
    })

    for (let column = 1; column <= 18; column += 1) {
      const optionElement = document.createElement('option')
      optionElement.value = column.toString()
      optionElement.textContent = column.toString()
      columnSelect.appendChild(optionElement)
    }
  }

  const formatLocation = (element) => {
    const rowLabel = element.gridRow === 'Ln' || element.gridRow === 'An'
      ? `${element.gridRow} row`
      : `Row ${element.gridRow}`
    return `${rowLabel}, Column ${element.gridColumn}`
  }

  const updateCounts = () => {
    filledCount.textContent = filled.toString()
    mistakeCount.textContent = mistakes.toString()
    remainingCount.textContent = remaining.size.toString()
    scoreCount.textContent = score.toString()
    scoreTotal.textContent = scorePossible.toString()
    attemptsLeftValue.textContent = attemptsLeft.toString()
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

  const setFeedback = (message, tone = '') => {
    feedback.textContent = message
    feedback.className = `feedback ${tone}`.trim()
  }

  const setCategoryHighlight = (category) => {
    selectedCategory = category
    ui.setCategoryHighlight(category)

    app.querySelectorAll('.legend-item').forEach((item) => {
      item.classList.toggle('active', !!category && item.dataset.category === category)
    })
  }

  const positionInfoCard = (anchorCell) => {
    if (!anchorCell) {
      return
    }
    const wrapperRect = tableWrapper.getBoundingClientRect()
    const cellRect = anchorCell.getBoundingClientRect()
    const cardRect = infoCard.getBoundingClientRect()
    const gap = 12
    const relativeLeft = cellRect.left - wrapperRect.left + tableWrapper.scrollLeft
    const relativeTop = cellRect.top - wrapperRect.top + tableWrapper.scrollTop
    let left = relativeLeft + cellRect.width + gap
    if (left + cardRect.width > tableWrapper.scrollWidth) {
      left = relativeLeft - cardRect.width - gap
    }
    if (left < gap) {
      left = gap
    }
    let top = relativeTop
    const gridBottom = tableGrid.offsetTop + tableGrid.offsetHeight
    const maxTop = Math.min(
      tableWrapper.scrollHeight - cardRect.height - gap,
      gridBottom - cardRect.height - gap
    )
    if (top > maxTop) {
      top = Math.max(gap, maxTop)
    }
    if (top < gap) {
      top = gap
    }
    infoCard.style.left = `${left}px`
    infoCard.style.top = `${top}px`
    infoCard.style.right = 'auto'
  }

  const ensureInfoCardVisible = () => {
    const rect = infoCard.getBoundingClientRect()
    const padding = 16
    const viewHeight = window.innerHeight || document.documentElement.clientHeight
    let delta = 0
    if (rect.top < padding) {
      delta = rect.top - padding
    } else if (rect.bottom > viewHeight - padding) {
      delta = rect.bottom - viewHeight + padding
    }
    if (delta !== 0) {
      window.scrollBy({ top: delta, behavior: 'smooth' })
    }
  }

  const showInfoCard = (element, anchorCell = null) => {
    if (!element) {
      return
    }
    infoElement = element
    const details = elementDetails.get(element.number) ?? {}
    infoSymbol.textContent = element.symbol
    infoName.textContent = getElementName(element)
    infoNumber.textContent = element.number.toString()
    infoCategory.textContent = getCategoryLabel(element.category)
    infoAppearance.textContent = formatValue(details.appearance)
    infoState.textContent = formatValue(details.stateAtSTP)
    infoLink.href = details.source || buildWikiUrl(element.name)
    infoSummary.textContent = formatValue(details.summary)
    infoMelt.textContent = formatValue(details.meltingPointK, details.meltingPointK ? ' K' : '')
    infoBoil.textContent = formatValue(details.boilingPointK, details.boilingPointK ? ' K' : '')
    infoElectro.textContent = formatValue(details.electronegativity)
    const densitySuffix = details.density
      ? (details.stateAtSTP === 'Gas' ? ' g/L' : ' g/cm³')
      : ''
    infoDensity.textContent = formatValue(details.density, densitySuffix)
    infoConfig.textContent = formatValue(details.electronConfiguration)
    infoDiscoveryYear.textContent = formatValue(details.discoveryYear)
    infoDiscovery.textContent = formatValue(details.discoveredBy)
    infoNamed.textContent = formatValue(details.namedBy)
    infoOccurrence.textContent = formatValue(details.naturalOccurrence)
    infoIsotopes.textContent = formatValue(details.commonIsotopes)
    if (details.image?.url) {
      infoImage.src = details.image.url
      infoImage.alt = details.image.title || `${getElementName(element)} sample`
      infoImageCredit.textContent = details.image.attribution || ''
      infoMedia.classList.remove('hidden')
    } else {
      infoImage.src = ''
      infoImage.alt = ''
      infoImageCredit.textContent = ''
      infoMedia.classList.add('hidden')
    }
    infoCard.classList.remove('hidden')
    positionInfoCard(anchorCell)
    ensureInfoCardVisible()
  }

  const hideInfoCard = () => {
    infoCard.classList.add('hidden')
    infoElement = null
  }

  const setGameState = (isPlaying) => {
    gameStarted = isPlaying
    startButton.disabled = isPlaying
    revealButton.disabled = isPlaying
    endButton.disabled = !isPlaying
    refreshButton.disabled = !refreshEnabled
    submitButton.disabled = !isPlaying || answerSelect.value === 'location'
    skipButton.disabled = !isPlaying
    if (!isPlaying) {
      stopTimer()
    }
    if (isPlaying) {
      hideInfoCard()
      if (revealSelectedCell) {
        revealSelectedCell.classList.remove('reveal-selected')
        revealSelectedCell = null
      }
    }
  }

  const validateSelections = () => {
    const revealValue = revealSelect.value
    const answerValue = answerSelect.value

    if (revealValue === answerValue) {
      startButton.disabled = true
      submitButton.disabled = true
      setFeedback('Pick different prompt and answer attributes.', 'warning')
      return false
    }

    startButton.disabled = false
    submitButton.disabled = !gameStarted
    if (!gameStarted) {
      setFeedback('Ready when you are. Press "Start new game."')
    }
    return true
  }

  const updateInputMode = () => {
    const answerValue = answerSelect.value
    if (answerValue === 'location') {
      textAnswer.classList.add('hidden')
    } else {
      locationInput.classList.add('hidden')
      textAnswer.classList.remove('hidden')
    }

    if (answerValue === 'name') {
      textAnswer.placeholder = 'Type the element name'
    } else if (answerValue === 'symbol') {
      textAnswer.placeholder = 'Type the symbol (e.g., Fe)'
    } else if (answerValue === 'number') {
      textAnswer.placeholder = 'Type the atomic number'
    }

    if (answerValue === 'location') {
      locationInput.classList.add('hidden')
      submitButton.disabled = true
      ui.setLocationMode(true)
      if (gameStarted) {
        setFeedback('Click the element in the table to answer.', 'warning')
      }
    } else {
      ui.setLocationMode(false)
      if (gameStarted) {
        submitButton.disabled = false
      }
    }

    const restrictOrder = answerValue === 'number' || answerValue === 'location'
    if (restrictOrder) {
      orderSelect.value = 'random'
      orderSelect.disabled = true
      highlightToggle.checked = false
      highlightToggle.disabled = true
    } else {
      orderSelect.disabled = false
      highlightToggle.disabled = false
    }
  }

  const updatePrompt = () => {
    if (!gameStarted || !currentElement) {
      promptValue.textContent = 'Choose your options and start.'
      ui.clearHighlight()
      return
    }

    const revealValue = revealSelect.value
    if (revealValue === 'name') {
      promptValue.textContent = getElementName(currentElement)
    } else if (revealValue === 'symbol') {
      promptValue.textContent = currentElement.symbol
    } else if (revealValue === 'number') {
      promptValue.textContent = currentElement.number.toString()
    }

    if (highlightToggle.checked) {
      ui.highlightCell(currentElement.number)
    } else {
      ui.clearHighlight()
    }
  }

  const getAnswerValue = (element) => {
    const answerValue = answerSelect.value
    if (answerValue === 'name') {
      return getElementName(element)
    }
    if (answerValue === 'symbol') {
      return element.symbol
    }
    if (answerValue === 'number') {
      return element.number.toString()
    }
    return formatLocation(element)
  }

  const pickNextElement = () => {
    const remainingArray = Array.from(remaining)
    if (!remainingArray.length) {
      currentElement = null
      promptValue.textContent = 'All done! Perfect run or try again.'
      setFeedback('Table complete — great work!', 'success')
      submitButton.disabled = true
      ui.clearHighlight()
      stopTimer()
      return
    }

    elementCells.forEach((cell) => {
      cell.classList.remove('locked-wrong')
      cell.dataset.locked = 'false'
    })

    ui.updateAtomicNumbers(atomicToggle.checked)

    if (orderSelect.value === 'sequential') {
      const ordered = elements.map((element) => element.number)
      while (sequentialIndex < ordered.length && !remaining.has(ordered[sequentialIndex])) {
        sequentialIndex += 1
      }

      if (sequentialIndex >= ordered.length) {
        currentElement = null
        promptValue.textContent = 'All done! Perfect run or try again.'
        setFeedback('Table complete — great work!', 'success')
        submitButton.disabled = true
        ui.clearHighlight()
        stopTimer()
        return
      }

      const nextNumber = ordered[sequentialIndex]
      currentElement = elements.find((element) => element.number === nextNumber)
    } else {
      const nextNumber = remainingArray[Math.floor(Math.random() * remainingArray.length)]
      currentElement = elements.find((element) => element.number === nextNumber)
    }
    updatePrompt()
  }

  const resetInputs = () => {
    textAnswer.value = ''
    rowSelect.value = '1'
    columnSelect.value = '1'
  }

  const revealTable = (highlightMissed = false) => {
    ui.revealAll(highlightMissed, missedElements)
    elements.forEach((element) => {
      const cell = elementCells.get(element.number)
      if (cell) {
        renderElementCell(element, cell)
      }
    })
  }

  const resetTable = () => {
    ui.reset()
    if (revealSelectedCell) {
      revealSelectedCell.classList.remove('reveal-selected')
      revealSelectedCell = null
    }
    hideInfoCard()
    ui.updateAtomicNumbers(atomicToggle.checked)
  }

  const startGame = () => {
    remaining = new Set(elements.map((element) => element.number))
    mistakes = 0
    filled = 0
    missedElements = new Set()
    tableRevealed = false
    refreshEnabled = false
    revealWithMissed = false
    sequentialIndex = 0
    attemptsLeft = 3
    score = 0
    scorePossible = 0
    setGameState(true)
    startTimer()
    revealButton.textContent = 'Reveal table'

    ui.reset()
    updateCounts()
    resetInputs()
    ui.updateAtomicNumbers(atomicToggle.checked)
    setFeedback('Game started. Good luck!')
    pickNextElement()
  }

  const getAnswerOutcome = () => {
    if (!currentElement) {
      return { isCorrect: false }
    }

    const answerValue = answerSelect.value
    if (answerValue === 'location') {
      const rowValue = rowSelect.value
      const columnValue = Number(columnSelect.value)
      return {
        isCorrect: rowValue === currentElement.gridRow && columnValue === currentElement.gridColumn
      }
    }

    const answerText = textAnswer.value
    if (!answerText.trim()) {
      return { isCorrect: false }
    }

    if (answerValue === 'name') {
      const normalizedAnswer = normalizeText(answerText)
      const expectedName = normalizeText(getElementNameForLanguage(currentElement, currentLanguage))
      if (normalizedAnswer === expectedName) {
        return { isCorrect: true }
      }
      const otherLanguage = currentLanguage === 'en' ? 'cs' : 'en'
      const otherName = normalizeText(getElementNameForLanguage(currentElement, otherLanguage))
      if (normalizedAnswer === otherName) {
        return { isCorrect: false, isLanguageMismatch: true, expectedLanguage: currentLanguage }
      }
      return { isCorrect: false }
    }

    if (answerValue === 'symbol') {
      return { isCorrect: normalizeText(answerText) === normalizeText(currentElement.symbol) }
    }

    const numericAnswer = Number(answerText)
    return { isCorrect: Number.isFinite(numericAnswer) && numericAnswer === currentElement.number }
  }

  const fillCurrentCell = () => {
    const cell = elementCells.get(currentElement.number)
    if (!cell) {
      return
    }

    cell.classList.add('filled')
    renderElementCell(currentElement, cell)
  }

  const markMissed = () => {
    const cell = elementCells.get(currentElement.number)
    if (!cell) {
      return
    }
    cell.classList.add('missed')
    missedElements.add(currentElement.number)
  }

  const processAttempt = (isCorrect) => {
    if (!gameStarted || !currentElement) {
      return
    }

    if (!validateSelections()) {
      return
    }

    if (!isCorrect) {
      mistakes += 1
      attemptsLeft -= 1
      if (attemptsLeft > 0) {
        updateCounts()
        setFeedback(`Not quite. ${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} left.`, 'error')
        return
      }

      scorePossible += 3
      updateCounts()
      fillCurrentCell()
      markMissed()
      remaining.delete(currentElement.number)
      filled += 1
      setFeedback(`Out of attempts. Correct answer: ${getAnswerValue(currentElement)}.`, 'warning')
      attemptsLeft = 3
      resetInputs()
      pickNextElement()
      return
    }

    remaining.delete(currentElement.number)
    filled += 1
    score += attemptsLeft
    scorePossible += 3
    missedElements.delete(currentElement.number)
    if (orderSelect.value === 'sequential') {
      sequentialIndex += 1
    }
    updateCounts()
    fillCurrentCell()
    resetInputs()
    setFeedback('Correct! Next element coming up.', 'success')
    attemptsLeft = 3
    pickNextElement()
  }

  const submitAnswer = () => {
    if (!gameStarted || !currentElement) {
      return
    }

    if (!validateSelections()) {
      return
    }

    const outcome = getAnswerOutcome()
    if (outcome.isLanguageMismatch) {
      const expectedLabel = getLanguageLabel(outcome.expectedLanguage ?? currentLanguage)
      setFeedback(`Right element, wrong language. Please answer in ${expectedLabel}.`, 'warning')
      textAnswer.focus()
      textAnswer.select()
      return
    }

    processAttempt(outcome.isCorrect)
  }

  const skipQuestion = () => {
    if (!gameStarted || !currentElement) {
      return
    }
    mistakes += 3
    scorePossible += 3
    remaining.delete(currentElement.number)
    filled += 1
    fillCurrentCell()
    markMissed()
    setFeedback(`Skipped. Correct answer: ${getAnswerValue(currentElement)}.`, 'warning')
    attemptsLeft = 3
    updateCounts()
    resetInputs()
    pickNextElement()
  }

  // Initialize
  renderSelectOptions(languageSelect, periodicTableConfig.languageOptions)
  renderSelectOptions(revealSelect, periodicTableConfig.promptModes)
  renderSelectOptions(answerSelect, periodicTableConfig.answerModes)
  languageSelect.value = currentLanguage
  revealSelect.value = 'name'
  answerSelect.value = 'symbol'
  renderLocationOptions()
  updateLegendLabels()
  updateCounts()
  updateInputMode()
  validateSelections()
  ui.updateAtomicNumbers(false)
  setGameState(false)
  resetTimer()
  refreshButton.disabled = true
  revealTable(false)
  tableRevealed = true
  revealButton.textContent = 'Hide table'

  // Event listeners
  backButton.addEventListener('click', () => {
    if (timerId) {
      clearInterval(timerId)
    }
    onBack()
  })

  startButton.addEventListener('click', () => {
    if (!validateSelections()) {
      return
    }
    startGame()
  })

  replayButton.addEventListener('click', () => {
    if (!validateSelections()) {
      return
    }
    startGame()
  })

  revealButton.addEventListener('click', () => {
    if (gameStarted) {
      return
    }
    if (tableRevealed) {
      resetTable()
      tableRevealed = false
      revealButton.textContent = 'Reveal table'
      setFeedback('Table hidden. Start a game to play.')
      return
    }
    revealTable(revealWithMissed)
    hideInfoCard()
    tableRevealed = true
    revealButton.textContent = 'Hide table'
    setFeedback('Table revealed. Start a game to play.', 'warning')
  })

  endButton.addEventListener('click', () => {
    if (!gameStarted) {
      return
    }
    refreshEnabled = true
    revealWithMissed = true
    setGameState(false)
    revealTable(true)
    tableRevealed = true
    revealButton.textContent = 'Hide table'
    setFeedback('Game ended. Missed elements highlighted.', 'warning')
  })

  refreshButton.addEventListener('click', () => {
    if (!refreshEnabled) {
      return
    }
    setGameState(false)
    resetTimer()
    remaining = new Set(elements.map((element) => element.number))
    mistakes = 0
    filled = 0
    attemptsLeft = 3
    score = 0
    scorePossible = 0
    missedElements = new Set()
    tableRevealed = false
    refreshEnabled = false
    revealWithMissed = false
    updateCounts()
    resetInputs()
    resetTable()
    ui.clearHighlight()
    promptValue.textContent = 'Choose your options and start.'
    setFeedback('Table refreshed. Ready for a new game.')
    revealButton.textContent = 'Reveal table'
    refreshButton.disabled = true
  })

  infoClose.addEventListener('click', () => {
    hideInfoCard()
    if (revealSelectedCell) {
      revealSelectedCell.classList.remove('reveal-selected')
      revealSelectedCell = null
    }
  })

  submitButton.addEventListener('click', submitAnswer)
  skipButton.addEventListener('click', skipQuestion)
  textAnswer.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      submitAnswer()
    }
  })

  tableGrid.addEventListener('click', (event) => {
    if (!gameStarted && tableRevealed) {
      const revealCell = event.target.closest('.element-cell')
      if (!revealCell) {
        return
      }
      if (revealSelectedCell && revealSelectedCell !== revealCell) {
        revealSelectedCell.classList.remove('reveal-selected')
      }
      revealSelectedCell = revealCell
      revealSelectedCell.classList.add('reveal-selected')
      const selectedElement = elementByNumber.get(Number(revealCell.dataset.number))
      showInfoCard(selectedElement, revealCell)
      return
    }
    if (!gameStarted || answerSelect.value !== 'location' || !currentElement) {
      return
    }

    const cell = event.target.closest('.element-cell')
    if (!cell) {
      return
    }

    if (cell.dataset.locked === 'true') {
      return
    }

    const numberValue = Number(cell.dataset.number)
    const isCorrect = numberValue === currentElement.number
    if (!isCorrect) {
      cell.classList.add('locked-wrong')
      cell.dataset.locked = 'true'
    }
    processAttempt(isCorrect)
  })

  revealSelect.addEventListener('change', () => {
    validateSelections()
    updatePrompt()
  })

  answerSelect.addEventListener('change', () => {
    updateInputMode()
    validateSelections()
  })

  languageSelect.addEventListener('change', () => {
    currentLanguage = languageSelect.value
    updateLanguage()
  })

  highlightToggle.addEventListener('change', updatePrompt)
  atomicToggle.addEventListener('change', () => ui.updateAtomicNumbers(atomicToggle.checked))

  orderSelect.addEventListener('change', () => {
    if (gameStarted) {
      setFeedback('Order updated. Restart to apply the new sequence.', 'warning')
    }
  })

  legendToggle.addEventListener('click', () => {
    categoryLegend.classList.toggle('collapsed')
    legendToggle.textContent = categoryLegend.classList.contains('collapsed')
      ? 'Show legend'
      : 'Hide legend'
  })

  categoryLegend.addEventListener('click', (event) => {
    const item = event.target.closest('.legend-item')
    if (!item) {
      return
    }
    const category = item.dataset.category
    if (!category) {
      return
    }
    setCategoryHighlight(selectedCategory === category ? null : category)
  })

  // Return cleanup function
  return {
    destroy: () => {
      if (timerId) {
        clearInterval(timerId)
      }
    }
  }
}
