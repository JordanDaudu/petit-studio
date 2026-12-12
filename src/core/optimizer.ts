import {
  asHex,
  budget,
  merge,
  plain,
  profile,
  rgb,
  type Caption,
} from './format'
export const qualities = [
  'Maximum quality',
  'Balanced',
  'Maximum space',
] as const
export type Quality = (typeof qualities)[number]
function distance(a: string | null, b: string | null) {
  const x = rgb(a ?? profile.reset),
    y = rgb(b ?? profile.reset)
  return x.reduce(
    (sum, n, i) => sum + [0.3, 0.59, 0.11][i] * (n - y[i]) ** 2,
    0,
  )
}
export function optimize(
  input: Caption,
  quality: Quality,
  approximate = false,
): Caption {
  if (!qualities.includes(quality)) throw Error('Unknown optimization mode.')
  let runs = merge(input)
  const unformatted = [{ text: plain(runs), color: null }]
  if (budget(unformatted).total > profile.limit) return runs
  if (approximate)
    runs = merge(
      runs.map((r) => ({
        ...r,
        color: r.color
          ? asHex(rgb(r.color).map((n) => Math.round(n / 17) * 17))
          : null,
      })),
    )
  const original = budget(runs)
  const available = Math.max(0, profile.limit - budget(unformatted).total)
  const target =
    quality === 'Maximum space'
      ? Math.min(
          profile.limit,
          budget(unformatted).total + Math.max(6, Math.round(available * 0.35)),
        )
      : quality === 'Balanced' && original.total > profile.limit
        ? profile.limit - 2
        : profile.limit
  while (runs.length && budget(runs).total > target) {
    let best = Infinity,
      next: Caption | undefined
    const oldCost = budget(runs).total
    runs.forEach((r, i) => {
      const choices = new Set([
        runs[i - 1]?.color ?? null,
        runs[i + 1]?.color ?? null,
        null,
      ])
      for (const color of choices) {
        if (color === r.color) continue
        const candidate = merge(
          runs.map((v, j) => (i === j ? { ...v, color } : v)),
        )
        const saved = oldCost - budget(candidate).total
        if (saved <= 0) continue
        const score = (distance(r.color, color) * r.text.length) / saved
        if (score < best) {
          best = score
          next = candidate
        }
      }
    })
    if (!next) return unformatted
    runs = next
  }
  return runs
}
