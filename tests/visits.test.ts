import { afterEach, expect, it, vi } from 'vitest'
import { countStudioVisit } from '../src/core/visits'

const endpoint = 'https://example.goatcounter.com/count'
const studio = 'https://jordandaudu.github.io/petit-studio/'

afterEach(() => vi.unstubAllGlobals())

it('sends only the fixed studio path when someone opens a shared caption', () => {
  vi.stubGlobal(
    'location',
    new URL(studio + '?source=private#share=private-caption'),
  )
  vi.stubGlobal('navigator', { onLine: true, webdriver: false })
  const request = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('fetch', request)
  countStudioVisit(endpoint)
  expect(request).toHaveBeenCalledExactlyOnceWith(
    endpoint + '?p=/petit-studio/',
    {
      credentials: 'omit',
      referrerPolicy: 'origin',
      cache: 'no-store',
      mode: 'no-cors',
    },
  )
})

it.each([
  ['', studio, true, false],
  [endpoint, studio, false, false],
  [endpoint, studio, true, true],
  [endpoint, 'http://localhost:4173/petit-studio/', true, false],
  [endpoint, 'https://jordandaudu.github.io/another-project/', true, false],
] as const)(
  'skips unconfigured, offline, automated and off-site visits (%s, %s, %s, %s)',
  (target, url, onLine, webdriver) => {
    vi.stubGlobal('location', new URL(url))
    vi.stubGlobal('navigator', { onLine, webdriver })
    const request = vi.fn()
    vi.stubGlobal('fetch', request)
    countStudioVisit(target)
    expect(request).not.toHaveBeenCalled()
  },
)
