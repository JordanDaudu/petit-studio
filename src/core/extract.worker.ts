import { extract } from './extract'
self.onmessage = (
  e: MessageEvent<{ pixels: Uint8ClampedArray; count: number }>,
) => {
  try {
    self.postMessage({ colors: extract(e.data.pixels, e.data.count) })
  } catch (err) {
    self.postMessage({
      error: err instanceof Error ? err.message : 'Palette extraction failed.',
    })
  }
}
