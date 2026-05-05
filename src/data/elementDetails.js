import dataset from './PeriodicTableJSON.json'
import discoveryData from './periodic-table-basic.json'
import isotopeData from './isotope-data.json'

const details = new Map()

const discoveryByNumber = new Map(
  discoveryData.map((item) => [Number(item.atomicNumber), item])
)

const isotopeByNumber = new Map(
  Object.entries(isotopeData).map(([number, data]) => [Number(number), data])
)

dataset.elements.filter((element) => element.number >= 1 && element.number <= 118).forEach((element) => {
  const discovery = discoveryByNumber.get(element.number) ?? {}
  const isotope = isotopeByNumber.get(element.number) ?? {}
  details.set(element.number, {
    atomicMass: element.atomic_mass ?? null,
    appearance: element.appearance ?? null,
    meltingPointK: element.melt ?? null,
    boilingPointK: element.boil ?? null,
    electronegativity: element.electronegativity_pauling ?? null,
    density: element.density ?? null,
    stateAtSTP: element.phase ?? null,
    discoveredBy: element.discovered_by ?? null,
    namedBy: element.named_by ?? null,
    summary: element.summary ?? null,
    electronConfiguration: element.electron_configuration_semantic ?? element.electron_configuration ?? null,
    source: element.source ?? null,
    image: element.image ?? null,
    discoveryYear: discovery.yearDiscovered ?? null,
    naturalOccurrence: isotope.naturalOccurrence ?? null,
    commonIsotopes: isotope.commonIsotopes ?? null
  })
})

export const elementDetails = details
