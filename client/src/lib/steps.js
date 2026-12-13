// Groups a build into instruction steps, like a LEGO booklet:
// consecutive pieces placed on the same level form one step.
// Because a build is an ordered list, the steps come straight from the data.
export function buildSteps(placements) {
  const steps = []
  placements.forEach((p, i) => {
    const last = steps[steps.length - 1]
    if (last && last.y === p.y) last.end = i + 1
    else steps.push({ y: p.y, start: i, end: i + 1 })
  })
  return steps
}

// The parts list for one step: how many of each part, in which colour.
export function stepParts(placements, step) {
  const counts = new Map()
  for (const p of placements.slice(step.start, step.end)) {
    const key = `${p.part}|${p.color}`
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts]
    .map(([key, count]) => {
      const [part, color] = key.split('|')
      return { part, color, count }
    })
    .sort((a, b) => a.part.localeCompare(b.part) || b.count - a.count)
}
