/**
 * Timer utility for tracking elapsed time during quiz sessions
 */
export class Timer {
  constructor() {
    this.timerId = null
    this.gameStartTime = null
    this.elapsedMs = 0
  }

  /**
   * Start the timer
   */
  start() {
    if (this.timerId) {
      clearInterval(this.timerId)
    }
    this.gameStartTime = Date.now()
    this.elapsedMs = 0
    this.timerId = setInterval(() => {
      this.elapsedMs = Date.now() - this.gameStartTime
    }, 1000)
  }

  /**
   * Stop the timer and record final elapsed time
   */
  stop() {
    if (this.timerId) {
      clearInterval(this.timerId)
      this.timerId = null
    }
    if (this.gameStartTime) {
      this.elapsedMs = Date.now() - this.gameStartTime
      this.gameStartTime = null
    }
  }

  /**
   * Reset the timer to zero
   */
  reset() {
    if (this.timerId) {
      clearInterval(this.timerId)
      this.timerId = null
    }
    this.gameStartTime = null
    this.elapsedMs = 0
  }

  /**
   * Get elapsed time in milliseconds
   */
  getElapsed() {
    return this.elapsedMs
  }

  /**
   * Format elapsed time as MM:SS or H:MM:SS
   */
  formatElapsed() {
    const totalSeconds = Math.floor(this.elapsedMs / 1000)
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60
    const minuteLabel = hours > 0 ? String(minutes).padStart(2, '0') : String(minutes)
    const secondLabel = String(seconds).padStart(2, '0')
    return hours > 0
      ? `${hours}:${minuteLabel}:${secondLabel}`
      : `${minuteLabel}:${secondLabel}`
  }
}
