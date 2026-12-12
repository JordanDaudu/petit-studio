import { asHex, hex, letters, merge, rgb, type Caption } from './format'
export type Stop = { color: string; at: number }
export type Mode = 'Letter' | 'Word' | 'Line' | 'Alternating' | 'Repeating'
export type Gradient = { stops: Stop[]; mode: Mode; steps: number }
export const modes: Mode[] = [
  'Letter',
  'Word',
  'Line',
  'Alternating',
  'Repeating',
]
export const stopsFrom = (colors: string[]) =>
  colors.map((color, i) => ({
    color: hex(color),
    at: Math.round((100 * i) / Math.max(1, colors.length - 1)),
  }))
export function checkGradient(g: Gradient) {
  if (
    !g ||
    !Array.isArray(g.stops) ||
    g.stops.length < 2 ||
    g.stops.length > 8 ||
    !modes.includes(g.mode) ||
    !Number.isInteger(g.steps) ||
    g.steps < 2 ||
    g.steps > 32
  )
    throw Error('Invalid gradient settings.')
  return {
    mode: g.mode,
    steps: g.steps,
    stops: g.stops
      .map((s) => {
        if (!Number.isFinite(s.at) || s.at < 0 || s.at > 100)
          throw Error('Invalid stop position.')
        return { color: hex(s.color), at: s.at }
      })
      .sort((a, b) => a.at - b.at),
  }
}
export function at(stops: Stop[], pos: number) {
  const right = stops.findIndex((s) => s.at >= pos)
  if (right === -1) return stops[stops.length - 1].color
  if (right === 0) return stops[0].color
  const a = stops[right - 1],
    b = stops[right],
    t = (pos - a.at) / (b.at - a.at || 1)
  const dest = rgb(b.color)
  return asHex(rgb(a.color).map((n, i) => n + (dest[i] - n) * t))
}
export function paint(text: string, settings: Gradient): Caption {
  const g = checkGradient(settings)
  const units =
    g.mode === 'Line'
      ? (text.match(/[^\n]*\n|[^\n]+$/g) ?? [])
      : g.mode === 'Word'
        ? (text.match(/\s*\S+\s*|\s+/gu) ?? [])
        : letters(text)
  return merge(
    units.map((text, i) => {
      const p =
        Math.round((i / Math.max(1, units.length - 1)) * (g.steps - 1)) /
        (g.steps - 1)
      const color =
        g.mode === 'Alternating'
          ? g.stops[i % g.stops.length].color
          : g.mode === 'Repeating'
            ? at(g.stops, ((i % g.steps) / (g.steps - 1)) * 100)
            : at(g.stops, p * 100)
      return { text, color }
    }),
  )
}
