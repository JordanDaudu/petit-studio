import { describe, expect, it } from 'vitest'
import {
  frames,
  gradients,
  palettes,
  symbols,
  templates,
} from '../src/core/catalog'

const hex = /^#[0-9a-f]{6}$/

describe('built-in asset library', () => {
  it('gives each asset an unambiguous name within its collection', () => {
    for (const collection of [
      palettes,
      gradients,
      symbols,
      frames,
      templates,
    ]) {
      expect(
        new Set(collection.map((item) => item.name.toLowerCase())).size,
      ).toBe(collection.length)
    }
  })

  it('provides distinct, valid colors for every palette and gradient', () => {
    expect(palettes.length).toBeGreaterThanOrEqual(15)
    expect(gradients.length).toBeGreaterThanOrEqual(30)
    for (const item of [...palettes, ...gradients]) {
      expect(item.colors.length).toBeGreaterThanOrEqual(2)
      expect(new Set(item.colors).size).toBe(item.colors.length)
      expect(item.colors.every((color) => hex.test(color))).toBe(true)
    }
    const categories = new Set(gradients.map((item) => item.category))
    for (const name of [
      'Pastel',
      'Celestial',
      'Seasonal',
      'Rainbow',
      'Nature',
      'Warm',
      'Cool',
      'Elegant',
      'Vibrant',
      'Minimal',
    ]) {
      expect(categories.has(name)).toBe(true)
    }
  })

  it('keeps every original caption within the MiniCorner budget with full color and break tags', () => {
    expect(templates.length).toBeGreaterThanOrEqual(40)
    expect(new Set(templates.map((item) => item.text)).size).toBe(
      templates.length,
    )
    expect(new Set(templates.map((item) => item.category)).size).toBe(6)
    for (const item of templates) {
      expect(item.color).toMatch(hex)
      expect(item.text).not.toMatch(/[<>]/)
      const fullColorOutput = `<${item.color}>${item.text.replaceAll('\n', '<br>')}`
      expect(fullColorOutput.length, item.name).toBeLessThanOrEqual(92)
    }
  })

  it('keeps complete symbol sequences distinct and carries evidence with each asset', () => {
    expect(new Set(symbols.map((item) => item.value)).size).toBe(symbols.length)
    expect(
      symbols.every((item) => item.value && item.keywords && item.category),
    ).toBe(true)
    expect(symbols.find((item) => item.value === '✿')?.status).toBe(
      'Community-tested',
    )
    expect(symbols.find((item) => item.value === '🍁')?.status).toBe('Unknown')
    expect(frames.find((item) => item.left === '「')?.status).toBe(
      'Community-tested',
    )
    expect(frames.find((item) => item.name === 'Night sky')?.status).toBe(
      'Unknown',
    )
  })
})
