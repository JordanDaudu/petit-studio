import { hex, merge, plain, MAX_TEXT, type Caption } from './format'
import { checkGradient, type Gradient } from './gradient'
export type Design = {
  name: string
  doc: Caption
  gradient: Gradient
  destination: 'minicorner'
}
export type Creation = Design & { id: string; updated: string }
export type Asset = {
  name: string
  kind: 'palette' | 'gradient' | 'frame'
  colors?: string[]
  gradient?: Gradient
  left?: string
  right?: string
}
export type Library = {
  version: 1
  creations: Creation[]
  assets: Asset[]
  favorites: string[]
  recentColors: string[]
  recentSymbols: string[]
  copied: Creation[]
}
export const emptyLibrary = (): Library => ({
  version: 1,
  creations: [],
  assets: [],
  favorites: [],
  recentColors: [],
  recentSymbols: [],
  copied: [],
})
export const defaultGradient: Gradient = {
  stops: [
    { at: 0, color: '#9a79bb' },
    { at: 100, color: '#de9eba' },
  ],
  steps: 6,
  mode: 'Letter',
}
const obj = (v: unknown): Record<string, unknown> => {
  if (!v || typeof v !== 'object' || Array.isArray(v))
    throw Error('Expected an object in the file.')
  return v as Record<string, unknown>
}
const str = (s: unknown, max = 140) => {
  if (typeof s !== 'string' || s.length > max)
    throw Error('Invalid or oversized text in the file.')
  return s
}
const arr = (s: unknown, max = 500): unknown[] => {
  if (!Array.isArray(s) || s.length > max)
    throw Error('Invalid or oversized list in the file.')
  return s
}
export function readDesign(value: unknown): Design {
  const v = obj(value)
  if (v.destination !== 'minicorner') throw Error('Unsupported destination.')
  const doc = merge(
    arr(v.doc, MAX_TEXT).map((item) => {
      const r = obj(item)
      return {
        text: str(r.text, MAX_TEXT),
        color: r.color === null ? null : hex(str(r.color, 7)),
      }
    }),
  )
  if (plain(doc).length > MAX_TEXT) throw Error('Caption is too long.')
  return {
    name: str(v.name),
    destination: v.destination,
    doc,
    gradient: checkGradient(v.gradient as Gradient),
  }
}
function readCreation(value: unknown): Creation {
  const v = obj(value),
    updated = str(v.updated, 32),
    id = str(v.id, 100)
  if (!id || !Number.isFinite(Date.parse(updated)))
    throw Error('Invalid creation record.')
  return { ...readDesign(v), id, updated }
}
function readAsset(value: unknown): Asset {
  const v = obj(value),
    name = str(v.name)
  if (v.kind === 'frame')
    return {
      kind: v.kind,
      name,
      left: str(v.left, 64),
      right: str(v.right, 64),
    }
  if (v.kind === 'gradient')
    return {
      kind: v.kind,
      name,
      gradient: checkGradient(v.gradient as Gradient),
    }
  if (v.kind === 'palette') {
    const colors = arr(v.colors, 24).map((s) => hex(str(s)))
    if (!colors.length) throw Error('A palette needs a color.')
    return { kind: v.kind, name, colors }
  }
  throw Error('Unknown asset type.')
}
export function readLibrary(value: unknown): Library {
  const v = obj(value)
  if (v.version === 0) {
    return {
      ...emptyLibrary(),
      creations: arr(v.captions).map((s, i) => ({
        ...readDesign({
          name: 'Imported caption ' + (i + 1),
          doc: [{ text: str(s, MAX_TEXT), color: null }],
          destination: 'minicorner',
          gradient: defaultGradient,
        }),
        id: crypto.randomUUID(),
        updated: new Date().toISOString(),
      })),
    }
  }
  if (v.version !== 1) throw Error('Unsupported library version.')
  return {
    version: 1,
    creations: arr(v.creations).map(readCreation),
    assets: arr(v.assets).map(readAsset),
    favorites: arr(v.favorites, 2500).map((s) => {
      const key = str(s, 250)
      if (!/^(color|gradient|symbol|template|frame):.+$/u.test(key))
        throw Error('Invalid favorite.')
      if (key.startsWith('color:')) return 'color:' + hex(key.slice(6))
      return key
    }),
    recentColors: arr(v.recentColors, 16).map((s) => hex(str(s))),
    recentSymbols: arr(v.recentSymbols, 16).map((s) => str(s)),
    copied: arr(v.copied, 16).map(readCreation),
  }
}
export function mergeLibraries(current: Library, incoming: Library): Library {
  const creations = [...current.creations]
  for (const c of incoming.creations) {
    const old = creations.find((x) => x.id === c.id)
    if (!old) creations.push(c)
    else if (
      JSON.stringify(old) !== JSON.stringify(c) &&
      !creations.some(
        (x) =>
          x.id !== c.id &&
          x.name === c.name &&
          x.updated === c.updated &&
          JSON.stringify(x.doc) === JSON.stringify(c.doc) &&
          JSON.stringify(x.gradient) === JSON.stringify(c.gradient),
      )
    )
      creations.push({ ...c, id: crypto.randomUUID() })
  }
  const assets = [...current.assets]
  const incomingFavorites = new Set(incoming.favorites)
  for (const asset of incoming.assets) {
    let name = asset.name,
      suffix = 2
    for (;;) {
      const existing = assets.find(
        (a) => a.kind === asset.kind && a.name === name,
      )
      const candidate = { ...asset, name }
      if (!existing) {
        assets.push(candidate)
        break
      }
      if (
        JSON.stringify(readAsset(existing)) ===
        JSON.stringify(readAsset(candidate))
      )
        break
      name = asset.name.slice(0, 130) + ' ' + suffix++
    }
    const key = asset.kind + ':' + asset.name
    if (name !== asset.name && incomingFavorites.delete(key))
      incomingFavorites.add(asset.kind + ':' + name)
  }
  return readLibrary({
    version: 1,
    creations,
    assets,
    favorites: [...new Set([...current.favorites, ...incomingFavorites])],
    recentColors: [
      ...new Set([...current.recentColors, ...incoming.recentColors]),
    ].slice(0, 16),
    recentSymbols: [
      ...new Set([...current.recentSymbols, ...incoming.recentSymbols]),
    ].slice(0, 16),
    copied: [
      ...current.copied,
      ...incoming.copied.filter(
        (x) => !current.copied.some((c) => c.id === x.id),
      ),
    ].slice(0, 16),
  })
}
export const MAX_LIBRARY_BYTES = 2_000_000
export const recent = <T>(items: T[], item: T) =>
  [item, ...items.filter((x) => x !== item)].slice(0, 12)
let database: Promise<IDBDatabase> | undefined
function db() {
  return (database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open('petit-studio-library', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('library')
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  }))
}
export async function updateLibrary(
  change?: (lib: Library) => Library,
): Promise<Library> {
  const database = await db()
  return new Promise((resolve, reject) => {
    const tx = database.transaction(
        'library',
        change ? 'readwrite' : 'readonly',
      ),
      store = tx.objectStore('library'),
      r = store.get('current')
    let next: Library
    r.onsuccess = () => {
      try {
        next = r.result === undefined ? emptyLibrary() : readLibrary(r.result)
        if (change) {
          next = readLibrary(change(next))
          if (new Blob([JSON.stringify(next)]).size > MAX_LIBRARY_BYTES)
            throw Error(
              'Library is full. Export a backup and remove old creations.',
            )
          store.put(next, 'current')
        }
      } catch (e) {
        tx.abort()
        reject(e)
      }
    }
    tx.oncomplete = () => resolve(next)
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error ?? Error('Library save interrupted.'))
  })
}
export function encodeShare(design: Design) {
  const d = readDesign(design)
  const bytes = new TextEncoder().encode(
    JSON.stringify([
      1,
      d.name,
      d.doc.map((r) => [r.text, r.color]),
      d.gradient,
      d.destination,
    ]),
  )
  const value = btoa(Array.from(bytes, (x) => String.fromCharCode(x)).join(''))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
  if (value.length > 6500)
    throw Error(
      'This creation is too large for a link. Export your library instead.',
    )
  return '#/share/' + value
}
export function decodeShare(value: string): Design {
  if (value.length > 6500 || !/^[-\w]+$/.test(value))
    throw Error('Invalid or oversized share link.')
  try {
    const [v, name, runs, gradient, destination] = JSON.parse(
      new TextDecoder('utf-8', { fatal: true }).decode(
        Uint8Array.from(
          atob(value.replaceAll('-', '+').replaceAll('_', '/')),
          (c) => c.charCodeAt(0),
        ),
      ),
    )
    if (v !== 1) throw Error()
    return readDesign({
      name,
      doc: arr(runs, MAX_TEXT).map((x) => {
        const [text, color] = arr(x, 2)
        return { text, color }
      }),
      gradient,
      destination,
    })
  } catch {
    throw Error('This share link is damaged or uses an unsupported version.')
  }
}
