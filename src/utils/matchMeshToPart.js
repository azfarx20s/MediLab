function normalizeLabel(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[-_.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function matchMeshToPart(meshName, data, manualOverrides = {}) {
  if (!meshName || !Array.isArray(data)) return null

  const overrideId = manualOverrides[meshName]
  if (overrideId === '__unmapped__') return null
  if (overrideId) {
    return data.find((part) => part.id === overrideId) || null
  }

  const normalizedMesh = normalizeLabel(meshName)
  if (!normalizedMesh) return null

  // 1. Exact match against part id, display name, or meshNames aliases
  for (const part of data) {
    const candidates = [part.id, part.name, ...(part.meshNames || [])]
    if (candidates.some((alias) => normalizeLabel(alias) === normalizedMesh)) {
      return part
    }
  }

  // 2. Substring match sorted longest-alias-first (prevents "dermis" matching "hypodermis")
  const weightedAliases = []
  for (const part of data) {
    const candidates = [part.id, ...(part.meshNames || [])]
    for (const alias of candidates) {
      const normalizedAlias = normalizeLabel(alias)
      if (normalizedAlias.length >= 3) {
        weightedAliases.push({ part, alias: normalizedAlias })
      }
    }
  }

  weightedAliases.sort((a, b) => b.alias.length - a.alias.length)

  const match = weightedAliases.find(({ alias }) =>
    normalizedMesh.includes(alias)
  )

  return match ? match.part : null
}