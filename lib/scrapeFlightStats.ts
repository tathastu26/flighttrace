const SCRAPE_TIMEOUT_MS = 6000

const fetchText = async (url: string): Promise<string | null> => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), SCRAPE_TIMEOUT_MS)
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0',
        Accept: 'text/html,application/json',
      },
    })
    if (!response.ok) return null
    return await response.text()
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

const parseDelayMinutes = (payload: string): number | null => {
  if (!payload) return null

  if (/on\s*time/i.test(payload)) return 0

  const patterns = [
    /delay[^0-9]{0,20}([0-9]{1,4})\s*min/i,
    /"delayMinutes"\s*:\s*([0-9]{1,4})/i,
    /data-delay-minutes=['"]?([0-9]{1,4})/i,
  ]

  for (const pattern of patterns) {
    const match = payload.match(pattern)
    if (match && match[1]) {
      const value = Number(match[1])
      if (Number.isFinite(value)) return Math.max(0, Math.round(value))
    }
  }

  return null
}

export const scrapeFlightDelay = async (flight: string): Promise<number | null> => {
  const trimmed = flight.trim()
  if (!trimmed) return null

  const queryUrl = `https://www.flightstats.com/v2/flight-tracker/search?query=${encodeURIComponent(trimmed)}`
  const payload = await fetchText(queryUrl)
  if (!payload) return null

  return parseDelayMinutes(payload)
}
