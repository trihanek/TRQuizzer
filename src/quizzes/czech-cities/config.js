import { cities } from './data/cities.js'
import { MAP_BOUNDS } from './utils.js'

/**
 * Czech Cities Quiz Configuration
 */
export const czechCitiesConfig = {
  id: 'czech-cities',
  title: 'Czech Cities Blind Map',
  description: 'Test your knowledge of Czech geography by placing pins on city locations',

  items: cities,
  totalCount: cities.length,

  // Prompt/answer modes (map-only interaction)
  promptModes: [
    { value: 'name', label: 'City Name' }
  ],

  answerModes: [
    { value: 'location', label: 'Click on Map' }
  ],

  // Difficulty levels (filter by population)
  difficultyLevels: [
    { value: 'easy', label: 'Easy (3 largest)', minPopulation: 200000 },
    { value: 'medium', label: 'Medium (~15 cities)', minPopulation: 50000 },
    { value: 'hard', label: 'Hard (~30 cities)', minPopulation: 20000 },
    { value: 'expert', label: 'Expert (50 cities)', minPopulation: 10000 }
  ],

  supportsLanguages: ['en', 'cs'],
  supportsOrder: true,
  supportsHighlight: false,
  supportsCategories: false,

  visualizationType: 'map',

  // Map configuration
  mapBounds: MAP_BOUNDS,

  // Scoring thresholds (per user preference: moderate)
  scoringDistances: {
    attempt1: { perfect: 10, good: 25, fair: 50 },
    attempt2: { perfect: 10, good: 25 },
    attempt3: { perfect: 10 }
  }
}
