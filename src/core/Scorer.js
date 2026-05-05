/**
 * Scorer utility for tracking quiz scores
 */
export class Scorer {
  constructor() {
    this.score = 0
    this.scorePossible = 0
  }

  /**
   * Add points based on number of attempts used
   * @param {number} attemptsLeft - Remaining attempts (3, 2, or 1)
   * @param {number} maxAttempts - Maximum attempts per question (default: 3)
   */
  addAttempt(attemptsLeft, maxAttempts = 3) {
    this.score += attemptsLeft
    this.scorePossible += maxAttempts
  }

  /**
   * Record a skipped question (no points earned)
   * @param {number} maxAttempts - Maximum attempts per question (default: 3)
   */
  addSkip(maxAttempts = 3) {
    this.scorePossible += maxAttempts
  }

  /**
   * Get current score
   */
  getScore() {
    return this.score
  }

  /**
   * Get total possible score
   */
  getPossible() {
    return this.scorePossible
  }

  /**
   * Get percentage score
   */
  getPercentage() {
    if (this.scorePossible === 0) {
      return 0
    }
    return (this.score / this.scorePossible) * 100
  }

  /**
   * Reset score to zero
   */
  reset() {
    this.score = 0
    this.scorePossible = 0
  }
}
