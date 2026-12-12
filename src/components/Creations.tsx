import { useRef, useState } from 'react'
import {
  Copy,
  Trash2,
  Download,
  Upload,
  BookMarked,
  PenLine,
} from 'lucide-react'
import {
  emptyLibrary,
  readLibrary,
  mergeLibraries,
  type Creation,
  type Library,
} from '../core/library'
import { plain } from '../core/format'
import { Dialog, IconButton, SearchBox, Words } from './ui'
export type Mutate = (f: (l: Library) => Library) => Promise<boolean>
export function Creations({
  lib,
  change,
  open,
  notice,
  useAsset,
}: {
  lib: Library
  change: Mutate
  open: (c: Creation) => void
  notice: (s: string) => void
  useAsset: (s: string) => void
}) {
  const [q, search] = useState(''),
    [sort, order] = useState('Recent'),
    [group, filter] = useState('Saved captions'),
    [del, remove] = useState<Creation | null>(null),
    [incoming, ask] = useState<Library | null>(null)
  const file = useRef<HTMLInputElement>(null)
  async function importFile(f?: File) {
    if (!f) return
    try {
      if (f.size > 2e6) throw Error('Library files must be under 2 MB.')
      ask(readLibrary(JSON.parse(await f.text())))
    } catch (e) {
      notice('Import failed. ' + (e as Error).message)
    }
  }
  function exportFile() {
    const blob = new Blob([JSON.stringify(lib, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob),
      a = document.createElement('a')
    a.href = url
    a.download = 'petit-studio-library.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
  }
  const matches = (s: string) => s.toLowerCase().includes(q.toLowerCase())
  const list = (group === 'Recently copied' ? lib.copied : lib.creations)
    .filter((c) => matches(c.name + ' ' + plain(c.doc)))
    .sort((a, b) =>
      sort === 'A to Z'
        ? a.name.localeCompare(b.name)
        : b.updated.localeCompare(a.updated),
    )
  return (
    <div className="panel library-view">
      <div className="subheading">
        <h2>Personal library</h2>
        <div className="buttons">
          <button className="secondary" onClick={() => file.current?.click()}>
            <Upload size={15} />
            Import
          </button>
          <button className="secondary" onClick={exportFile}>
            <Download size={15} />
            Export
          </button>
        </div>
      </div>
      <input
        ref={file}
        hidden
        type="file"
        accept="application/json,.json"
        aria-label="Import library file"
        onChange={(e) => {
          void importFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <div className="filters">
        <SearchBox value={q} change={search} label="Search your library" />
        <select
          aria-label="Library filter"
          value={group}
          onChange={(e) => filter(e.target.value)}
        >
          {[
            'Saved captions',
            'Recently copied',
            'Favorites',
            'Custom assets',
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          aria-label="Sort creations"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          <option>Recent</option>
          <option>A to Z</option>
        </select>
      </div>
      {group === 'Favorites' ? (
        <div className="list-grid">
          {lib.favorites.filter(matches).map((k) => (
            <button className="secondary" key={k} onClick={() => useAsset(k)}>
              {k.replace(':', ' · ')}
            </button>
          ))}
          {!lib.favorites.length && (
            <p>Use a heart in any collection to keep a favorite.</p>
          )}
        </div>
      ) : group === 'Custom assets' ? (
        <div className="list-grid">
          {lib.assets
            .filter((x) => matches(x.name))
            .map((x, i) => (
              <button
                className="secondary"
                key={i}
                onClick={() => useAsset(x.kind + ':' + x.name)}
              >
                {x.name} · {x.kind}
              </button>
            ))}
          {!lib.assets.length && (
            <p>Save a palette, gradient, or frame to find it here.</p>
          )}
        </div>
      ) : list.length ? (
        <div className="template-grid">
          {list.map((c) => (
            <article className="template-item" key={c.id}>
              <small>{new Date(c.updated).toLocaleString()}</small>
              <h3>{c.name}</h3>
              <div className="paper">
                <Words doc={c.doc} />
              </div>
              <div className="buttons">
                <button className="text-btn" onClick={() => open(c)}>
                  <PenLine size={15} />
                  Open in editor
                </button>
                <IconButton
                  title={'Duplicate ' + c.name}
                  onClick={async () => {
                    if (
                      await change((l) => ({
                        ...l,
                        creations: [
                          ...l.creations,
                          {
                            ...c,
                            name: (c.name + ' copy').slice(0, 140),
                            id: crypto.randomUUID(),
                            updated: new Date().toISOString(),
                          },
                        ],
                      }))
                    )
                      notice('Creation duplicated.')
                  }}
                >
                  <Copy />
                </IconButton>
                <IconButton
                  title={'Delete ' + c.name}
                  onClick={() => remove(c)}
                >
                  <Trash2 />
                </IconButton>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty">
          <BookMarked size={32} />
          <h3>{q ? 'No matches' : 'Your captions live here'}</h3>
          <p>
            {q
              ? 'Try another search.'
              : 'Save a creation in the editor, then return to open or duplicate it.'}
          </p>
        </div>
      )}
      <p className="hint">
        Saved on this browser. Export a backup before clearing site data or
        moving devices.
      </p>
      {del && (
        <Dialog title="Delete this creation?" close={() => remove(null)}>
          <p>
            Remove “{del.name}” from {group.toLowerCase()}?
          </p>
          <div className="buttons">
            <button className="secondary" onClick={() => remove(null)}>
              Cancel
            </button>
            <button
              className="primary"
              onClick={async () => {
                const key = group === 'Recently copied' ? 'copied' : 'creations'
                if (
                  await change((l) => ({
                    ...l,
                    [key]: l[key].filter((c) => c.id !== del.id),
                  }))
                )
                  remove(null)
              }}
            >
              Delete creation
            </button>
          </div>
        </Dialog>
      )}
      {incoming && (
        <Dialog title="Import library" close={() => ask(null)}>
          <p>
            Merge {incoming.creations.length} captions and{' '}
            {incoming.assets.length} custom assets. Existing items are kept.
            Conflicting captions are imported as copies.
          </p>
          <div className="buttons">
            <button className="secondary" onClick={() => ask(null)}>
              Cancel
            </button>
            <button
              className="primary"
              onClick={async () => {
                if (
                  await change((l) =>
                    mergeLibraries(l ?? emptyLibrary(), incoming),
                  )
                ) {
                  ask(null)
                  notice('Library imported.')
                }
              }}
            >
              Merge library
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
