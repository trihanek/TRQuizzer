/**
 * Main menu component for quiz selection
 * Displays quizzes in a card grid layout
 */
export class Menu {
  constructor(quizRegistry) {
    this.registry = quizRegistry
    this.container = null
    this.currentQuiz = null
  }

  /**
   * Render the menu interface
   */
  render(container) {
    this.container = container

    const quizzes = Array.from(this.registry.entries())

    this.container.innerHTML = `
      <div class="menu">
        <header class="menu-header">
          <h1>Quiz Collection</h1>
          <p>Select a quiz to begin learning</p>
        </header>

        <div class="quiz-grid">
          ${quizzes.map(([id, quizData]) => this.renderQuizCard(id, quizData.config)).join('')}
        </div>
      </div>
    `

    // Add click handlers
    quizzes.forEach(([id]) => {
      const card = this.container.querySelector(`[data-quiz-id="${id}"]`)
      if (card) {
        card.addEventListener('click', () => this.loadQuiz(id))
      }
    })
  }

  /**
   * Render a single quiz card
   */
  renderQuizCard(id, config) {
    const icon = this.getQuizIcon(id)

    return `
      <div class="quiz-card" data-quiz-id="${id}">
        <div class="quiz-card-icon">${icon}</div>
        <h2 class="quiz-card-title">${config.title}</h2>
        <p class="quiz-card-description">${config.description}</p>
      </div>
    `
  }

  /**
   * Get icon/emoji for a quiz
   */
  getQuizIcon(quizId) {
    const icons = {
      'periodic-table': '⚛️',
      'czech-cities': '🗺️',
      'olympic-cities': '🏅',
      'space-probes': '🚀'
    }
    return icons[quizId] || '📚'
  }

  /**
   * Load and initialize a quiz
   */
  async loadQuiz(quizId) {
    const quizData = this.registry.get(quizId)
    if (!quizData) {
      console.error(`Quiz not found: ${quizId}`)
      return
    }

    // Hide menu
    this.hide()

    // Dynamically import and initialize quiz
    const quizModule = await quizData.init()
    const initFunction = quizModule.default || quizModule[`init${this.capitalize(quizId.replace(/-/g, ''))}`]

    if (typeof initFunction === 'function') {
      this.currentQuiz = initFunction(this.container, () => this.show())
    } else {
      console.error(`Quiz init function not found for: ${quizId}`)
      this.show()
    }
  }

  /**
   * Show the menu
   */
  show() {
    if (this.currentQuiz && typeof this.currentQuiz.destroy === 'function') {
      this.currentQuiz.destroy()
      this.currentQuiz = null
    }
    this.render(this.container)
  }

  /**
   * Hide the menu
   */
  hide() {
    if (this.container) {
      this.container.innerHTML = ''
    }
  }

  /**
   * Capitalize first letter
   */
  capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1)
  }
}
