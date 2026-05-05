# Periodic Table Trainer

Learn the periodic table with guided prompts and a live visual grid. Choose which attribute to reveal and which one to answer, then fill the full table with as few mistakes as possible.

## Features
- Visual periodic table grid with 118 elements
- Randomized prompts based on your chosen reveal/answer attributes
- Toggle between random or atomic-number order
- Tracks filled cells, remaining cells, and mistakes
- Supports name, symbol, atomic number, and location answers
- Location answers are selected by clicking the correct element
- Highlight toggle is disabled for atomic number and location modes
- Atomic number and location modes use random order only
- Three attempts per question with a score based on attempts
- Skip button counts as three mistakes and reveals the answer
- Progress timer tracks total game duration
- Element info card with images, summaries, and key properties

## Run locally

```powershell
npm install
npm run dev
```

Then open the URL Vite prints in the terminal.

## Build

```powershell
npm run build
npm run preview
```

## How to play
1. Choose the prompt attribute (what you see).
2. Choose the answer attribute (what you type).
3. Start a new game and fill the table.

## Data sources
- Element data and images are sourced from the open dataset `Bowserinator/Periodic-Table-JSON`.
- Dataset README notes: melt/boil are in Kelvin, densities are g/L for gases and g/cm³ for solids/liquids, and missing values are represented as null.
- Each element includes a `source` URL (generally Wikipedia) and image attributions from Wikimedia Commons.
- Discovery year is sourced from `andrejewski/periodic-table` (`data.json`).
- Natural isotopic abundances and common isotopes are generated from the `periodictable` (NIST) dataset via `scripts/generate-isotope-data.py`.

## Data checks
- The app filters the dataset to atomic numbers 1–118.
- Basic validation confirms every element in this range has a unique atomic number.

Enjoy learning!
