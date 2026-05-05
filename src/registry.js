/**
 * Quiz registry
 * Maps quiz IDs to their configurations and init functions
 */

export const quizRegistry = new Map([
  ['periodic-table', {
    config: {
      id: 'periodic-table',
      title: 'Periodic Table Quiz',
      description: 'Learn all 118 elements of the periodic table',
      totalCount: 118
    },
    init: () => import('./quizzes/periodic-table/index.js')
  }],
  ['czech-cities', {
    config: {
      id: 'czech-cities',
      title: 'Czech Cities Blind Map',
      description: 'Test your knowledge of Czech geography by placing pins on city locations',
      totalCount: 90
    },
    init: () => import('./quizzes/czech-cities/index.js')
  }]
])
