/**
 * Periodic Table UI - Grid rendering and visualization
 */
export class PeriodicTableUI {
  constructor(config, elements) {
    this.config = config
    this.elements = elements
    this.elementCells = new Map()
    this.tableGrid = null
    this.container = null
  }

  /**
   * Build the periodic table grid
   */
  buildGrid(container) {
    this.container = container
    this.tableGrid = container.querySelector('#table-grid')

    if (!this.tableGrid) {
      console.error('Table grid container not found')
      return
    }

    this.tableGrid.innerHTML = ''
    this.tableGrid.style.gridTemplateColumns = '60px repeat(18, minmax(70px, 1fr))'
    this.tableGrid.style.gridTemplateRows = '32px repeat(7, minmax(76px, 1fr)) 24px repeat(2, minmax(76px, 1fr))'

    // Top-left corner cell
    const topLeft = document.createElement('div')
    topLeft.className = 'header-cell'
    topLeft.textContent = ''
    topLeft.style.gridColumn = '1'
    topLeft.style.gridRow = '1'
    this.tableGrid.appendChild(topLeft)

    // Column headers (1-18)
    for (let column = 1; column <= 18; column += 1) {
      const headerCell = document.createElement('div')
      headerCell.className = 'header-cell'
      headerCell.textContent = column.toString()
      headerCell.style.gridColumn = (column + 1).toString()
      headerCell.style.gridRow = '1'
      this.tableGrid.appendChild(headerCell)
    }

    // Row labels
    this.config.rowOrder.forEach((rowValue) => {
      const labelCell = document.createElement('div')
      labelCell.className = 'row-label'
      labelCell.textContent = rowValue
      labelCell.style.gridColumn = '1'
      labelCell.style.gridRow = this.config.rowIndexMap[rowValue].toString()
      this.tableGrid.appendChild(labelCell)
    })

    // Spacer row between main table and f-block
    const spacerRow = document.createElement('div')
    spacerRow.className = 'row-spacer'
    spacerRow.style.gridColumn = '1 / -1'
    spacerRow.style.gridRow = '9'
    this.tableGrid.appendChild(spacerRow)

    // Lanthanide marker
    const lnMarker = document.createElement('div')
    lnMarker.className = 'f-block-marker'
    lnMarker.textContent = '↘ Ln'
    lnMarker.style.gridColumn = '4'
    lnMarker.style.gridRow = this.config.rowIndexMap['6'].toString()
    this.tableGrid.appendChild(lnMarker)

    // Actinide marker
    const anMarker = document.createElement('div')
    anMarker.className = 'f-block-marker'
    anMarker.textContent = '↘ An'
    anMarker.style.gridColumn = '4'
    anMarker.style.gridRow = this.config.rowIndexMap['7'].toString()
    this.tableGrid.appendChild(anMarker)

    // Element cells
    this.elements.forEach((element) => {
      const cell = document.createElement('div')
      const categoryClass = this.config.categories[element.category] ?? ''
      cell.className = `element-cell ${categoryClass}`.trim()
      cell.dataset.number = element.number.toString()
      cell.dataset.row = element.gridRow
      cell.dataset.col = element.gridColumn.toString()
      cell.dataset.category = element.category
      cell.style.gridColumn = (element.gridColumn + 1).toString()
      cell.style.gridRow = this.config.rowIndexMap[element.gridRow].toString()
      cell.innerHTML = '<span class="placeholder">?</span>'
      this.elementCells.set(element.number, cell)
      this.tableGrid.appendChild(cell)
    })

    return this.elementCells
  }

  /**
   * Render element content in a cell
   */
  renderElement(element, cell, getNameFn) {
    cell.innerHTML = `
      <span class="element-number">${element.number}</span>
      <span class="element-symbol">${element.symbol}</span>
      <span class="element-name">${getNameFn(element)}</span>
    `
  }

  /**
   * Update a specific cell state
   */
  updateCell(elementNumber, state) {
    const cell = this.elementCells.get(elementNumber)
    if (!cell) return

    if (state.filled) {
      cell.classList.add('filled')
    } else {
      cell.classList.remove('filled')
    }

    if (state.missed) {
      cell.classList.add('missed')
    } else {
      cell.classList.remove('missed')
    }

    if (state.lockedWrong) {
      cell.classList.add('locked-wrong')
      cell.dataset.locked = 'true'
    } else {
      cell.classList.remove('locked-wrong')
      cell.dataset.locked = 'false'
    }
  }

  /**
   * Highlight a specific cell
   */
  highlightCell(elementNumber) {
    this.clearHighlight()
    const cell = this.elementCells.get(elementNumber)
    if (cell) {
      cell.classList.add('highlighted')
    }
  }

  /**
   * Clear all highlights
   */
  clearHighlight() {
    this.elementCells.forEach((cell) => {
      cell.classList.remove('highlighted')
    })
  }

  /**
   * Reveal all elements
   */
  revealAll(highlightMissed = false, missedElements = new Set()) {
    this.tableGrid.classList.add('revealed')
    this.elementCells.forEach((cell, number) => {
      cell.classList.add('filled')
      cell.classList.remove('locked-wrong')
      cell.dataset.locked = 'false'

      if (highlightMissed && missedElements.has(number)) {
        cell.classList.add('missed')
      } else {
        cell.classList.remove('missed')
      }
    })
  }

  /**
   * Reset all cells to placeholder state
   */
  reset() {
    this.tableGrid.classList.remove('revealed')
    this.elementCells.forEach((cell) => {
      cell.classList.remove('filled', 'missed', 'locked-wrong')
      cell.dataset.locked = 'false'
      cell.innerHTML = '<span class="placeholder">?</span>'
    })
  }

  /**
   * Update atomic numbers visibility
   */
  updateAtomicNumbers(show) {
    this.elementCells.forEach((cell, number) => {
      if (cell.classList.contains('filled')) {
        return
      }
      if (show) {
        cell.innerHTML = `
          <span class="element-number">${number}</span>
          <span class="placeholder">?</span>
        `
      } else {
        cell.innerHTML = '<span class="placeholder">?</span>'
      }
    })
  }

  /**
   * Set category highlight
   */
  setCategoryHighlight(category) {
    this.elementCells.forEach((cell) => {
      cell.classList.remove('category-dim', 'category-highlight')
      if (!category) {
        return
      }
      if (cell.dataset.category === category) {
        cell.classList.add('category-highlight')
      } else {
        cell.classList.add('category-dim')
      }
    })
  }

  /**
   * Toggle location mode (clickable cells)
   */
  setLocationMode(enabled) {
    if (enabled) {
      this.tableGrid.classList.add('location-mode')
    } else {
      this.tableGrid.classList.remove('location-mode')
    }
  }

  /**
   * Get element cell by number
   */
  getCell(elementNumber) {
    return this.elementCells.get(elementNumber)
  }
}
