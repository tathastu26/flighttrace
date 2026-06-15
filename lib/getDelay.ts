const toTimestamp = (value: unknown): number | null => {
  if (value == null) return null
  if (typeof value === 'number') {
    if (value > 10_000_000_000) return value
    if (value > 1_000_000_000) return value * 1000
    return null
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (/^\d+$/.test(trimmed)) {
      const numeric = Number(trimmed)
      if (Number.isFinite(numeric)) {
        if (numeric > 10_000_000_000) return numeric
        if (numeric > 1_000_000_000) return numeric * 1000
      }
    }
    const parsed = Date.parse(value)
    return Number.isNaN(parsed) ? null : parsed
  }
  return null
}

export const calculateDelay = (scheduledArrival: unknown, estimatedArrival: unknown): number | null => {
  const scheduled = toTimestamp(scheduledArrival)
  const estimated = toTimestamp(estimatedArrival)
  if (scheduled == null || estimated == null) return null

  const diffMinutes = Math.round((estimated - scheduled) / 60000)
  return diffMinutes < 0 ? 0 : diffMinutes
}

export const weatherDelay = (weatherData: Record<string, unknown>): number => {
  const main = (weatherData?.weather as Array<{ main?: string }> | undefined)?.[0]?.main

  switch (main) {
    case 'Thunderstorm':
      return 45
    case 'Rain':
      return 15
    case 'Fog':
    case 'Mist':
    case 'Haze':
    case 'Smoke':
      return 25
    default:
      return 0
  }
}
