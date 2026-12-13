export const gradientTargets = [
  'Selection or whole caption',
  'Selection only',
  'Word or selection',
  'Whole caption',
] as const
export type GradientTarget = (typeof gradientTargets)[number]
export type ColorTarget =
  'Typing or selection' | 'Word or selection' | 'Whole caption'
export const defaultColorTarget: ColorTarget = 'Typing or selection'
const words = new Intl.Segmenter(undefined, { granularity: 'word' })
// Offsets use UTF-16, matching both ProseMirror text positions and Segmenter.
export function wordRange(
  text: string,
  cursor: number,
): [number, number] | null {
  if (cursor < 0 || cursor > text.length) return null
  const segments = words.segment(text)
  const at = segments.containing(cursor)
  if (at?.isWordLike) return [at.index, at.index + at.segment.length]
  const before = segments.containing(cursor - 1)
  if (before?.isWordLike && before.index + before.segment.length === cursor)
    return [before.index, cursor]
  return null
}
