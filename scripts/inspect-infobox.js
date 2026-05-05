const extractInfobox = (wikitext) => {
  const match = wikitext.match(/\{\{\s*infobox[^\n]+/i)
  if (!match) {
    return null
  }
  const startIndex = wikitext.indexOf(match[0])
  if (startIndex === -1) {
    return null
  }
  let depth = 0
  for (let index = startIndex; index < wikitext.length - 1; index += 1) {
    const nextTwo = wikitext.slice(index, index + 2)
    if (nextTwo === '{{') {
      depth += 1
      index += 1
      continue
    }
    if (nextTwo === '}}') {
      depth -= 1
      index += 1
      if (depth === 0) {
        return wikitext.slice(startIndex, index + 1)
      }
    }
  }
  return null
}

const parseInfobox = (infobox) => {
  const data = {}
  if (!infobox) {
    return data
  }
  const lines = infobox.split('\n')
  let currentKey = null
  lines.forEach((line) => {
    const trimmed = line.trim()
    if (trimmed.startsWith('|')) {
      const equalsIndex = trimmed.indexOf('=')
      if (equalsIndex > -1) {
        const key = trimmed.slice(1, equalsIndex).trim()
        const value = trimmed.slice(equalsIndex + 1).trim()
        currentKey = key
        data[key] = value
      } else {
        currentKey = trimmed.slice(1).trim()
        data[currentKey] = ''
      }
      return
    }
    if (currentKey && !trimmed.startsWith('}}')) {
      data[currentKey] = `${data[currentKey]} ${trimmed}`.trim()
    }
  })
  return data
}

const fetchInfobox = async (title) => {
  const url = `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(title)}&prop=wikitext&format=json`
  const response = await fetch(url)
  const payload = await response.json()
  const wikitext = payload?.parse?.wikitext?.['*']
  if (wikitext) {
    const firstInfobox = wikitext.match(/\{\{\s*infobox[^\n]+/i)
    if (firstInfobox) {
      console.log(`${title} infobox template: ${firstInfobox[0].slice(2)}`)
    }
  }
  const infobox = extractInfobox(wikitext ?? '')
  return parseInfobox(infobox)
}

const inspect = async (title) => {
  const url = `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(title)}&prop=wikitext&format=json`
  const response = await fetch(url)
  const payload = await response.json()
  const wikitext = payload?.parse?.wikitext?.['*'] ?? ''
  const infoboxRaw = extractInfobox(wikitext) ?? ''
  if (infoboxRaw && !infoboxRaw.includes('|')) {
    const templateTitle = infoboxRaw.replace('{{', '').replace('}}', '').trim()
    const templateUrl = `https://en.wikipedia.org/w/api.php?action=parse&page=Template:${encodeURIComponent(templateTitle)}&prop=wikitext&format=json`
    const templateResponse = await fetch(templateUrl)
    const templatePayload = await templateResponse.json()
    const templateText = templatePayload?.parse?.wikitext?.['*'] ?? ''
    console.log(`${title} template contains "isotope": ${templateText.toLowerCase().includes('isotope')}`)
    console.log(`${title} template snippet:`)
    console.log(templateText.split('\n').slice(0, 16).join('\n'))
    const templateBox = extractInfobox(templateText) ?? ''
    const templateData = parseInfobox(templateBox)
    const templateKeys = Object.keys(templateData).filter((key) => (
      key.includes('discover') ||
      key.includes('abundance') ||
      key.includes('isotope') ||
      key.includes('occurrence')
    ))
    console.log(`${title} template keys:`, templateKeys)
  }
  const data = parseInfobox(infoboxRaw)
  const keys = Object.keys(data).filter((key) => (
    key.includes('discover') ||
    key.includes('abundance') ||
    key.includes('isotope') ||
    key.includes('occurrence')
  ))
  console.log(`${title} infobox snippet:`)
  console.log(infoboxRaw.split('\n').slice(0, 12).join('\n'))
  console.log(title, keys)
}

const run = async () => {
  await inspect('Hydrogen')
  await inspect('Iron')
  await inspect('Uranium')
}

run()
