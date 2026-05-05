import { Timer } from './Timer.js'
import { Scorer } from './Scorer.js'

/**
 * Base class for quiz implementations
 * Handles core game logic: state, scoring, timing, item selection
 */
export class QuizEngine {
  constructor(config) {
    this.config = config
    this.timer = new Timer()
    this.scorer = new Scorer()

    // Game state
    this.remaining = new Set()
    this.currentItem = null
    this.mistakes = 0
    this.filled = 0
    this.gameStarted = false
    this.sequentialIndex = 0
    this.attemptsLeft = 3
    this.missedItems = new Set()
  }

  /**
   * Start a new game
   */
  start() {
    this.remaining = new Set(this.config.items.map((item) => item.id || item.number))
    this.mistakes = 0
    this.filled = 0
    this.missedItems = new Set()
    this.sequentialIndex = 0
    this.attemptsLeft = 3
    this.gameStarted = true

    this.scorer.reset()
    this.timer.reset()
    this.timer.start()

    this.pickNext()
  }

  /**
   * End the current game
   */
  end() {
    this.gameStarted = false
    this.timer.stop()
    this.currentItem = null
  }

  /**
   * Pick the next item to quiz
   * Can be overridden by subclasses for custom selection logic
   */
  pickNext() {
    const remainingArray = Array.from(this.remaining)
    if (!remainingArray.length) {
      this.currentItem = null
      this.gameStarted = false
      this.timer.stop()
      return null
    }

    // Sequential or random selection based on config
    if (this.config.order === 'sequential') {
      const ordered = this.config.items.map((item) => item.id || item.number)
      while (this.sequentialIndex < ordered.length && !this.remaining.has(ordered[this.sequentialIndex])) {
        this.sequentialIndex += 1
      }

      if (this.sequentialIndex >= ordered.length) {
        this.currentItem = null
        this.gameStarted = false
        this.timer.stop()
        return null
      }

      const nextId = ordered[this.sequentialIndex]
      this.currentItem = this.config.items.find((item) => (item.id || item.number) === nextId)
    } else {
      // Random selection
      const nextId = remainingArray[Math.floor(Math.random() * remainingArray.length)]
      this.currentItem = this.config.items.find((item) => (item.id || item.number) === nextId)
    }

    return this.currentItem
  }

  /**
   * Submit an answer for the current item
   * Must be implemented by subclasses
   */
  validateAnswer(answer) {
    throw new Error('validateAnswer() must be implemented by subclass')
  }

  /**
   * Process an attempt (correct or incorrect)
   */
  processAttempt(isCorrect) {
    if (!this.gameStarted || !this.currentItem) {
      return
    }

    if (!isCorrect) {
      this.mistakes += 1
      this.attemptsLeft -= 1

      if (this.attemptsLeft > 0) {
        // Still have attempts left
        return { success: false, attemptsLeft: this.attemptsLeft, completed: false }
      }

      // Out of attempts
      this.scorer.addSkip()
      const itemId = this.currentItem.id || this.currentItem.number
      this.remaining.delete(itemId)
      this.filled += 1
      this.missedItems.add(itemId)
      this.attemptsLeft = 3
      this.pickNext()
      return { success: false, attemptsLeft: 0, completed: true, outOfAttempts: true }
    }

    // Correct answer
    const itemId = this.currentItem.id || this.currentItem.number
    this.remaining.delete(itemId)
    this.filled += 1
    this.scorer.addAttempt(this.attemptsLeft)
    this.missedItems.delete(itemId)

    if (this.config.order === 'sequential') {
      this.sequentialIndex += 1
    }

    this.attemptsLeft = 3
    this.pickNext()
    return { success: true, attemptsLeft: this.attemptsLeft, completed: true }
  }

  /**
   * Skip the current question
   */
  skip() {
    if (!this.gameStarted || !this.currentItem) {
      return
    }

    this.mistakes += 3
    this.scorer.addSkip()
    const itemId = this.currentItem.id || this.currentItem.number
    this.remaining.delete(itemId)
    this.filled += 1
    this.missedItems.add(itemId)
    this.attemptsLeft = 3
    this.pickNext()
  }

  /**
   * Get current game state
   */
  getState() {
    return {
      gameStarted: this.gameStarted,
      currentItem: this.currentItem,
      remaining: this.remaining.size,
      filled: this.filled,
      mistakes: this.mistakes,
      score: this.scorer.getScore(),
      scorePossible: this.scorer.getPossible(),
      attemptsLeft: this.attemptsLeft,
      elapsed: this.timer.formatElapsed(),
      totalItems: this.config.totalCount
    }
  }
}
