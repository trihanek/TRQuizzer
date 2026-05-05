/**
 * Utility functions shared across quizzes
 */

/**
 * Normalize text for comparison (trim and lowercase)
 */
export const normalizeText = (value) => value.trim().toLowerCase()

/**
 * Format a value with a suffix, or return 'Unknown' if empty
 */
export const formatValue = (value, suffix = '') => {
  if (value === null || value === undefined || value === '') {
    return 'Unknown'
  }
  return `${value}${suffix}`
}

/**
 * Build a Wikipedia URL from a page name
 */
export const buildWikiUrl = (name) =>
  `https://en.wikipedia.org/wiki/${encodeURIComponent(name.replaceAll(' ', '_'))}`
