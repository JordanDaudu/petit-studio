export type Run = { text: string; color: string | null }
export type Caption = Run[]
export const profile = {
  id: 'minicorner',
  name: 'MiniCorner',
  limit: 92,
  reset: '#443322',
  background: '#fffdf8',
  breakTag: '<br>',
  count: (s: string) => s.length,
} as const
export const MAX_TEXT = 4096
export const segmenter = new Intl.Segmenter(undefined, {
  granularity: 'grapheme',
})
export const letters = (s: string) =>
  [...segmenter.segment(s)].map((p) => p.segment)
export const plain = (runs: Caption) => runs.map((r) => r.text).join('')
export function hex(value: string) {
  if (!/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value))
    throw Error('Enter a three- or six-digit HEX color.')
  const v = value.toLowerCase()
  return v.length === 4 ? '#' + [...v.slice(1)].map((c) => c + c).join('') : v
}
export function short(value: string) {
  const v = hex(value)
  return v[1] === v[2] && v[3] === v[4] && v[5] === v[6]
    ? '#' + v[1] + v[3] + v[5]
    : v
}
export function merge(runs: Caption): Caption {
  const out: Caption = []
  for (const r of runs) {
    if (!r.text) continue
    const color = r.color ? hex(r.color) : null
    if (out.length && out[out.length - 1].color === color)
      out[out.length - 1].text += r.text
    else out.push({ text: r.text, color })
  }
  return out
}
export function serialize(runs: Caption) {
  let previous: string | null = null,
    result = ''
  for (const r of merge(runs)) {
    const color = r.color === profile.reset ? null : r.color
    if (color !== previous)
      result += '<' + short(color ?? profile.reset).toUpperCase() + '>'
    result += r.text.replaceAll('\n', profile.breakTag)
    previous = color
  }
  return result
}
export function parse(raw: string): Caption {
  if (raw.length > MAX_TEXT * 10)
    throw Error('Caption exceeds the import size limit.')
  const parts: Caption = []
  let color: string | null = null
  for (const token of raw.replace(/\r\n?/g, '\n').split(/(<[^>]*>|<[^>]*$)/)) {
    if (/^<#[0-9a-f]{3}([0-9a-f]{3})?>$/i.test(token)) {
      color = hex(token.slice(1, -1))
      if (color === profile.reset) color = null
    } else if (token === profile.breakTag) parts.push({ text: '\n', color })
    else if (token.includes('<'))
      throw Error(
        'Unsupported or incomplete tag. Use <#RGB>, <#RRGGBB>, or <br>.',
      )
    else parts.push({ text: token, color })
  }
  if (plain(parts).length > MAX_TEXT)
    throw Error('Caption exceeds the editing limit.')
  return merge(parts)
}
export function budget(doc: Caption) {
  const text = plain(doc),
    raw = serialize(doc),
    total = profile.count(raw),
    visible = profile.count(text)
  const issue = text.includes('<')
    ? 'An opening angle bracket may be read as a game tag.'
    : text.length > MAX_TEXT
      ? 'Caption exceeds the editing limit.'
      : total > profile.limit
        ? 'Caption exceeds the MiniCorner budget.'
        : null
  return {
    raw,
    total,
    visible,
    overhead: total - visible,
    remaining: profile.limit - total,
    issue,
    valid: !!text && !issue,
  }
}
export const rgb = (color: string) =>
  [1, 3, 5].map((i) => parseInt(hex(color).slice(i, i + 2), 16))
export const asHex = (channels: number[]) =>
  '#' +
  channels
    .map((n) =>
      Math.round(Math.min(255, Math.max(0, n)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
export function contrast(color: string) {
  const luminance = (v: string) =>
    rgb(v)
      .map((n) => n / 255)
      .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4))
      .reduce((a, n, i) => a + n * [0.2126, 0.7152, 0.0722][i], 0)
  const l = [luminance(color), luminance(profile.background)].sort(
    (a, b) => b - a,
  )
  return (l[0] + 0.05) / (l[1] + 0.05)
}
export const sample: Caption = [
  { text: 'Meet me among the ', color: '#775599' },
  { text: 'st', color: '#336677' },
  { text: 'ar', color: '#994466' },
  { text: 's ☆', color: '#995533' },
]
