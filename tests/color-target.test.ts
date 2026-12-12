import { expect, it } from 'vitest'
import { wordRange } from '../src/core/color-target'
it.each([
  [0, 0, 3],
  [2, 0, 3],
  [3, 0, 3],
  [4, 4, 8],
  [8, 4, 8],
])('finds a word at caret %i', (caret, a, b) =>
  expect(wordRange('Red Moon', caret)).toEqual([a, b]),
)
it('does not paint neighbors across empty space or new lines', () => {
  expect(wordRange('hi  moon', 3)).toBeNull()
  expect(wordRange('hi\n星', 3)).toEqual([3, 4])
  expect(wordRange('café', 5)).toEqual([0, 5])
  expect(wordRange('', 0)).toBeNull()
})
