import { describe, expect, it } from 'vitest'
import {
  budget,
  parse,
  serialize,
  plain,
  short,
  profile,
  hex,
} from '../src/core/format'
import { paint, stopsFrom } from '../src/core/gradient'
import { optimize, qualities } from '../src/core/optimizer'
describe('MiniCorner formatting', () => {
  it.each([
    ['', ''],
    ['hello', 'hello'],
    ['<#aabbcc>A<#abc>B', '<#ABC>AB'],
    ['<#123456>a<#432>b', '<#123456>a<#432>b'],
    ['a<br>b', 'a<br>b'],
  ])('canonicalizes %s', (input, output) =>
    expect(serialize(parse(input))).toBe(output),
  )
  it.each(['<#ab>bad', '<script>', '<br/>', 'unfinished <', '</color>'])(
    'rejects %s',
    (s) => expect(() => parse(s)).toThrow(),
  )
  it('counts exported UTF-16 including markup', () => {
    expect(budget(parse('😀é<br>'))).toMatchObject({
      visible: 5,
      total: 8,
      overhead: 3,
    })
    expect(budget(parse('a'.repeat(92))).valid).toBe(true)
    expect(budget(parse('a'.repeat(93))).valid).toBe(false)
  })
  it('validates colors', () => {
    expect(() => hex('red')).toThrow()
    expect(short('#abcdef')).toBe('#abcdef')
  })
})
describe('budget-aware colors', () => {
  const g = {
    stops: stopsFrom(['#f00', '#69a', '#00f']),
    steps: 24,
    mode: 'Letter' as const,
  }
  for (const quality of qualities)
    it('preserves text in ' + quality, () => {
      for (const text of [
        'sample gradient caption',
        '☆ a\né😀',
        'x'.repeat(92),
        'a'.repeat(93),
        'every little leaf',
        'a\nb\nc',
      ]) {
        const doc = paint(text, g),
          out = optimize(doc, quality, true)
        expect(plain(out)).toBe(text)
        expect(out).toEqual(optimize(doc, quality, true))
        if (budget([{ text, color: null }]).total <= profile.limit)
          expect(budget(out).total).toBeLessThanOrEqual(92)
        expect(plain(parse(serialize(out)))).toBe(text)
      }
    })
  it('preserves words, lines and grapheme clusters', () => {
    for (const mode of [
      'Word',
      'Line',
      'Letter',
      'Alternating',
      'Repeating',
    ] as const)
      expect(plain(paint(' a  é\n\n🌙!', { ...g, mode }))).toBe(' a  é\n\n🌙!')
  })
  it('approximates only when requested', () => {
    expect(serialize(optimize(parse('<#abcdef>hi'), 'Maximum quality'))).toBe(
      '<#ABCDEF>hi',
    )
    expect(
      serialize(optimize(parse('<#abcdef>hi'), 'Maximum quality', true)),
    ).toBe('<#ACE>hi')
  })
})
