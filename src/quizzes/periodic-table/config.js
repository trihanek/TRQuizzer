import { elements } from './data/elements.js'
import { categories } from './data/elementCategories.js'

/**
 * Periodic Table Quiz Configuration
 */
export const periodicTableConfig = {
  id: 'periodic-table',
  title: 'Periodic Table Quiz',
  description: 'Learn all 118 elements of the periodic table',

  // Data
  items: elements,
  totalCount: 118,

  // Prompt and answer modes
  promptModes: [
    { value: 'name', label: 'Name' },
    { value: 'symbol', label: 'Symbol' },
    { value: 'number', label: 'Atomic Number' }
  ],

  answerModes: [
    { value: 'name', label: 'Name' },
    { value: 'symbol', label: 'Symbol' },
    { value: 'number', label: 'Atomic Number' },
    { value: 'location', label: 'Location (row/column)' }
  ],

  // Features
  supportsLanguages: ['en', 'cs'],
  supportsOrder: true,
  supportsHighlight: true,
  supportsCategories: true,

  // Visualization
  visualizationType: 'grid',

  // Categories
  categories: categories,

  // Category labels (multilingual)
  categoryLabels: {
    en: {
      'alkali metal': 'Alkali metals',
      'alkaline earth metal': 'Alkaline earth metals',
      'transition metal': 'Transition metals',
      'post-transition metal': 'Post-transition metals',
      metalloid: 'Metalloids',
      nonmetal: 'Nonmetals',
      halogen: 'Halogens',
      'noble gas': 'Noble gases',
      lanthanide: 'Lanthanides',
      actinide: 'Actinides'
    },
    cs: {
      'alkali metal': 'Alkalické kovy',
      'alkaline earth metal': 'Kovy alkalických zemin',
      'transition metal': 'Přechodné kovy',
      'post-transition metal': 'Post‑přechodné kovy',
      metalloid: 'Polokovy',
      nonmetal: 'Nekovy',
      halogen: 'Halogeny',
      'noble gas': 'Vzácné plyny',
      lanthanide: 'Lanthanoidy',
      actinide: 'Aktinoidy'
    }
  },

  // Language options
  languageOptions: [
    { value: 'en', label: 'English' },
    { value: 'cs', label: 'Čeština' }
  ],

  // Grid configuration
  rowOrder: ['1', '2', '3', '4', '5', '6', '7', 'Ln', 'An'],
  rowIndexMap: {
    '1': 2,
    '2': 3,
    '3': 4,
    '4': 5,
    '5': 6,
    '6': 7,
    '7': 8,
    Ln: 10,
    An: 11
  }
}
