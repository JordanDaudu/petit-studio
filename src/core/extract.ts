import { asHex, rgb } from './format'
export const maxBytes = 12 * 1024 * 1024
export function validateImage(type: string, size: number) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(type))
    throw Error('Choose a PNG, JPEG or WebP image.')
  if (size <= 0 || size > maxBytes)
    throw Error('Choose an image smaller than 12 MB.')
}
export function extract(pixels: Uint8ClampedArray, count: number): string[] {
  if (!Number.isInteger(count) || count < 2 || count > 12)
    throw Error('Choose between 2 and 12 colors.')
  const bins = new Map<number, { sum: number[]; weight: number }>()
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue
    const key =
      ((pixels[i] >> 4) << 8) |
      ((pixels[i + 1] >> 4) << 4) |
      (pixels[i + 2] >> 4)
    const bin = bins.get(key) ?? { sum: [0, 0, 0], weight: 0 }
    for (let c = 0; c < 3; c++) bin.sum[c] += pixels[i + c]
    bin.weight++
    bins.set(key, bin)
  }
  const samples = [...bins.values()]
    .map((b) => ({
      weight: b.weight,
      color: asHex(b.sum.map((n) => n / b.weight)),
    }))
    .sort((a, b) => b.weight - a.weight)
  if (!samples.length) throw Error('The image has no visible pixels.')
  const result = [samples[0].color]
  while (result.length < count) {
    let best = -1,
      pick = ''
    for (const s of samples) {
      const v = rgb(s.color)
      const diff = Math.min(
        ...result.map((c) =>
          rgb(c).reduce((a, n, i) => a + (n - v[i]) ** 2, 0),
        ),
      )
      if (diff < 18 ** 2) continue
      const score = diff * Math.sqrt(s.weight)
      if (score > best) {
        best = score
        pick = s.color
      }
    }
    if (!pick) break
    result.push(pick)
  }
  return result
}
// Read intrinsic dimensions before delegating pixel decoding to the browser.
export function imageDimensions(bytes: Uint8Array, type: string): number[] {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const sig = (at: number, len: number) =>
    String.fromCharCode(...bytes.slice(at, at + len))
  if (
    type === 'image/png' &&
    d.getUint32(0) === 0x89504e47 &&
    sig(12, 4) === 'IHDR'
  )
    return [d.getUint32(16), d.getUint32(20)]
  if (type === 'image/webp' && sig(0, 4) === 'RIFF' && sig(8, 4) === 'WEBP') {
    const k = sig(12, 4)
    if (k === 'VP8X')
      return [
        (d.getUint32(24, true) & 0xffffff) + 1,
        (d.getUint32(27, true) & 0xffffff) + 1,
      ]
    if (k === 'VP8 ')
      return [d.getUint16(26, true) & 16383, d.getUint16(28, true) & 16383]
    if (k === 'VP8L') {
      const n = d.getUint32(21, true)
      return [(n & 16383) + 1, ((n >>> 14) & 16383) + 1]
    }
  }
  if (type === 'image/jpeg' && d.getUint16(0) === 0xffd8) {
    for (let i = 2; i + 8 < bytes.length;) {
      if (bytes[i] !== 255) break
      const marker = bytes[i + 1]
      if (
        [
          192, 193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207,
        ].includes(marker)
      )
        return [d.getUint16(i + 7), d.getUint16(i + 5)]
      const len = d.getUint16(i + 2)
      if (len < 2) break
      i += len + 2
    }
  }
  throw Error('Image header is damaged or unsupported.')
}
