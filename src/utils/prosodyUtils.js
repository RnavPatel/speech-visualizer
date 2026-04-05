const FILLERS = new Set(['um', 'uh', 'like', 'you know', 'basically', 'kind of', 'sort of', 'literally', 'actually', 'so'])

export function isFiller(word) {
  return FILLERS.has(word.toLowerCase().trim().replace(/[.,!?]/g, ''))
}

// Normalize a raw RMS value (0–~0.3 typical) to a 0–1 scale
export function normalizeAmplitude(rms) {
  return Math.min(rms / 0.25, 1)
}
