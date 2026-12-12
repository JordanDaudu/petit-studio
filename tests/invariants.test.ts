import { expect, it } from 'vitest'
import {
  budget,
  plain,
  parse,
  serialize,
  type Caption,
} from '../src/core/format'
import { paint, checkGradient } from '../src/core/gradient'
import { optimize, qualities, type Quality } from '../src/core/optimizer'
import { imageDimensions } from '../src/core/extract'
import { readFileSync } from 'node:fs'
it('preserves randomized caption text and stays within every attainable budget', () => {
  let seed = 271828
  function next(n: number) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed % n
  }
  const colors = [
    null,
    '#f0a',
    '#123456',
    '#443322',
    '#aabbcc',
    '#223',
    '#8899aa',
  ]
  const symbols = ['a', ' ', '\n', '星', 'é', '😀', '👩‍🌾']
  for (let i = 0; i < 80; i++) {
    const runs: Caption = Array.from({ length: next(40) + 1 }, () => ({
      text: symbols[next(symbols.length)],
      color: colors[next(colors.length)],
    }))
    const base = budget([{ text: plain(runs), color: null }])
    const result = optimize(runs, qualities[next(3)], !!next(2))
    expect(plain(result)).toBe(plain(runs))
    expect(plain(parse(serialize(result)))).toBe(plain(runs))
    if (base.total <= 92) expect(budget(result).total).toBeLessThanOrEqual(92)
  }
})
it('validates gradient stops, ranges and optimizer modes', () => {
  expect(() => checkGradient({ stops: [], steps: 2, mode: 'Word' })).toThrow()
  expect(() =>
    paint('abc', {
      stops: [
        { color: '#fff', at: -1 },
        { color: '#abc', at: 100 },
      ],
      steps: 2,
      mode: 'Letter',
    }),
  ).toThrow()
  expect(() => optimize([], 'unknown' as Quality)).toThrow()
  expect(
    serialize(optimize(parse('<#f00><#F00>hi<#432>'), 'Maximum quality')),
  ).toBe('<#F00>hi')
})
it('reads intrinsic dimensions without decoding large pixel surfaces', () => {
  expect(
    imageDimensions(readFileSync('public/brand/icon-192.png'), 'image/png'),
  ).toEqual([192, 192])
  expect(
    imageDimensions(
      readFileSync('public/planet-village.webp'),
      'image/webp',
    )[0],
  ).toBe(1080)
  const jpeg = Uint8Array.from([255, 216, 255, 192, 0, 17, 8, 0, 64, 0, 128, 3])
  expect(imageDimensions(jpeg, 'image/jpeg')).toEqual([128, 64])
})
