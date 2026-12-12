import { expect, it } from 'vitest'
import {
  encodeShare,
  decodeShare,
  readLibrary,
  mergeLibraries,
  emptyLibrary,
  defaultGradient,
} from '../src/core/library'
import { extract, validateImage, imageDimensions } from '../src/core/extract'
const d = {
  name: 'Stargazer',
  doc: [{ text: '☾\n春', color: '#aabbcc' }],
  destination: 'minicorner' as const,
  gradient: defaultGradient,
}
it('round-trips URL-safe shares', () => {
  const link = encodeShare(d)
  expect(decodeShare(link.split('/')[2])).toEqual(d)
  for (const s of ['', 'x'.repeat(7000), '!', 'e30'])
    expect(() => decodeShare(s)).toThrow()
})
it('migrates legacy captions, rejects malformed files, and merges conflicting IDs', () => {
  const a = readLibrary({ version: 0, captions: ['a'] })
  expect(a.creations[0].doc[0].text).toBe('a')
  expect(() => readLibrary({ version: 2 })).toThrow()
  expect(() => readLibrary({ ...emptyLibrary(), creations: [null] })).toThrow()
  const b = structuredClone(a)
  b.creations[0].doc = d.doc
  expect(mergeLibraries(a, b).creations).toHaveLength(2)
  expect(mergeLibraries(a, a).creations).toHaveLength(1)
})
it('extracts unique dominant and accent colors, ignoring transparency', () => {
  const p = new Uint8ClampedArray([
    255, 0, 0, 255, 255, 0, 0, 255, 0, 0, 255, 255, 0, 255, 0, 0,
  ])
  expect(extract(p, 4)).toEqual(['#ff0000', '#0000ff'])
  expect(() => extract(p, 14)).toThrow()
  expect(() => extract(new Uint8ClampedArray(12), 4)).toThrow()
})
it('rejects invalid and oversized images', () => {
  expect(() => validateImage('image/svg+xml', 12)).toThrow()
  expect(() => validateImage('image/png', 20e6)).toThrow()
  expect(() => imageDimensions(new Uint8Array(32), 'image/png')).toThrow()
})
it('keeps same-name custom gradients usable when merging backups twice', () => {
  const old = emptyLibrary(),
    next = emptyLibrary()
  old.assets = [
    { kind: 'gradient', name: 'Evening', gradient: defaultGradient },
  ]
  next.assets = [
    {
      kind: 'gradient',
      name: 'Evening',
      gradient: { ...defaultGradient, steps: 4 },
    },
  ]
  next.favorites = ['gradient:Evening']
  const both = mergeLibraries(old, next)
  expect(both.assets.map((a) => a.name)).toEqual(['Evening', 'Evening 2'])
  expect(both.favorites).toEqual(['gradient:Evening 2'])
  expect(mergeLibraries(both, next)).toEqual(both)
})
