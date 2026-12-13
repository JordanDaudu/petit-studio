import { defaultColorTarget, type ColorTarget } from '../core/color-target'
import { useState } from 'react'
import {
  Pipette,
  Heart,
  Copy,
  Plus,
  ImagePlus,
  PaintBucket,
  Check,
  Sparkles,
  Bookmark,
} from 'lucide-react'
import { palettes, frames, symbols, templates } from '../core/catalog'
import {
  budget,
  contrast,
  hex,
  short,
  plain,
  type Caption,
} from '../core/format'
import type { Library, Asset } from '../core/library'
import type { Editor } from './useEditor'
import { Favorite, IconButton, SearchBox, Dialog, Words, copyText } from './ui'

export type LibraryProps = {
  lib: Library
  fav: (id: string) => void
  save: (a: Asset) => void
  notice: (s: string) => void
}
export const clipboard = async (value: string, notice: (s: string) => void) => {
  try {
    await copyText(value)
    notice('Copied to clipboard.')
  } catch (e) {
    notice((e as Error).message)
  }
}
export function Colors({
  lib,
  fav,
  save,
  notice,
  editor,
  apply,
  extract,
  full = false,
}: {
  editor: Editor
  apply: (c: string, target: ColorTarget) => void
  extract: () => void
  full?: boolean
} & LibraryProps) {
  const [selected, setSelected] = useState('#775599'),
    [target, setTarget] = useState<ColorTarget>(defaultColorTarget),
    [name, setName] = useState(''),
    [colors, setColors] = useState<string[]>([]),
    [from, setFrom] = useState('Default'),
    [more, expand] = useState(full)
  const list = [
    ...palettes,
    ...lib.assets
      .filter((a) => a.kind === 'palette')
      .map((a) => ({ name: a.name, colors: a.colors! })),
  ]
  const [collection, select] = useState('Sakura')
  const active = list.find((p) => p.name === collection) ?? list[0]
  let c: string | undefined
  try {
    c = hex(selected)
  } catch {
    /* feedback is shown below */
  }
  function use(c: string) {
    setSelected(c)
    apply(c, target)
  }
  function swatches(items: string[]) {
    return (
      <div className="swatches">
        {items.map((s, i) => (
          <button
            className="swatch"
            key={s + i}
            title={'Apply ' + s}
            aria-label={'Apply ' + s}
            onClick={() => use(s)}
            style={{ background: s }}
          >
            {c === s && <Check size={17} />}
          </button>
        ))}
      </div>
    )
  }
  return (
    <div className="asset-content">
      <div className="subheading">
        <h3>Solid colors</h3>
        <button className="text-btn" onClick={extract}>
          <ImagePlus size={16} />
          Extract from image
        </button>
      </div>
      <div className="ink-target">
        <label className="inline-label">
          Color target
          <select
            value={target}
            onChange={(e) => setTarget(e.target.value as ColorTarget)}
          >
            <option>{defaultColorTarget}</option>
            <option>Word or selection</option>
            <option>Whole caption</option>
          </select>
        </label>
        <p className="hint">
          {target === 'Word or selection'
            ? 'Click a word or select text, then pick a color.'
            : target === defaultColorTarget
              ? 'Pick an ink and keep typing. Select letters to recolor them.'
              : 'The color will apply to every word.'}
        </p>
      </div>
      <div className="color-form">
        <input
          type="color"
          aria-label="Pick a color"
          value={c ?? '#775599'}
          onChange={(e) => use(e.target.value)}
        />
        <input
          aria-label="HEX color"
          maxLength={7}
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && c) use(c)
          }}
        />
        <IconButton
          title="Favorite color"
          disabled={!c}
          active={lib.favorites.includes('color:' + c)}
          onClick={() => fav('color:' + c)}
        >
          <Heart />
        </IconButton>
        {'EyeDropper' in window && (
          <IconButton
            title="Sample screen color"
            onClick={async () => {
              try {
                const api = window as unknown as {
                  EyeDropper: new () => {
                    open: () => Promise<{ sRGBHex: string }>
                  }
                }
                use((await new api.EyeDropper().open()).sRGBHex)
              } catch (e) {
                if ((e as Error).name !== 'AbortError')
                  notice('Screen color sampling is unavailable.')
              }
            }}
          >
            <Pipette />
          </IconButton>
        )}
        <button className="primary" disabled={!c} onClick={() => c && use(c)}>
          Apply color
        </button>
      </div>
      <p className="hint">
        {c
          ? short(c).length === 4
            ? 'Exact shorthand ' + short(c).toUpperCase() + ' · 6 units.'
            : 'Exact HEX · 9 units.'
          : 'Enter a valid three- or six-digit HEX.'}{' '}
        {c && contrast(c) < 4.5
          ? 'Low contrast on the caption background.'
          : ''}
      </p>
      <label className="inline-label">
        Palette
        <select value={collection} onChange={(e) => select(e.target.value)}>
          {list.map((p, i) => (
            <option key={p.name + i}>{p.name}</option>
          ))}
        </select>
      </label>
      {swatches(active.colors)}
      {lib.recentColors.length > 0 && (
        <>
          <h4>Recently used</h4>
          {swatches(lib.recentColors)}
        </>
      )}
      {lib.favorites.some((k) => k.startsWith('color:')) && (
        <>
          <h4>Favorite colors</h4>
          {swatches(
            lib.favorites
              .filter((k) => k.startsWith('color:'))
              .map((k) => k.slice(6)),
          )}
        </>
      )}
      <button className="text-btn" onClick={() => expand(!more)}>
        {more ? 'Hide' : 'More'} color tools
      </button>
      {more && (
        <div className="advanced-controls">
          <h3>Replace a color</h3>
          <div className="buttons">
            <select
              aria-label="Color to replace"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            >
              {[
                ...new Set([
                  'Default',
                  ...editor.selected().map((r) => r.color ?? 'Default'),
                ]),
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button
              className="secondary"
              disabled={!c}
              onClick={() => {
                editor.recolor(from === 'Default' ? null : from, c!)
                notice('Color replaced in caption selection.')
              }}
            >
              <PaintBucket size={15} />
              Replace
            </button>
          </div>
          <h3>Build a palette</h3>
          <div className="buttons">
            <input
              aria-label="Palette name"
              value={name}
              placeholder="Palette name"
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
            />
            <button
              className="secondary"
              disabled={!c || colors.length >= 24}
              onClick={() => setColors([...new Set([...colors, c!])])}
            >
              <Plus size={15} />
              Add color
            </button>
          </div>
          {swatches(colors)}
          <button
            className="secondary"
            disabled={!colors.length || !name.trim()}
            onClick={() => {
              save({ kind: 'palette', name: name.trim(), colors })
              setColors([])
            }}
          >
            Save palette
          </button>
        </div>
      )}
    </div>
  )
}
export function Symbols({
  lib,
  fav,
  notice,
  insert,
}: { insert: (s: string) => void } & LibraryProps) {
  const [q, search] = useState(''),
    [cat, category] = useState('All'),
    [verified, filter] = useState(true)
  const result = symbols.filter(
    (s) =>
      (cat === 'All' ||
        s.category === cat ||
        (cat === 'Favorites' && lib.favorites.includes('symbol:' + s.value)) ||
        (cat === 'Recent' && lib.recentSymbols.includes(s.value))) &&
      (!verified ||
        s.status === 'Community-tested' ||
        s.status === 'Verified') &&
      (s.name + s.value + s.category + s.keywords)
        .toLowerCase()
        .includes(q.toLowerCase()),
  )
  return (
    <div className="asset-content">
      <div className="filters">
        <SearchBox value={q} change={search} label="Search symbols" />
        <select
          aria-label="Symbol category"
          value={cat}
          onChange={(e) => category(e.target.value)}
        >
          {[
            'All',
            'Favorites',
            'Recent',
            ...new Set(symbols.map((s) => s.category)),
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <label className="checkbox">
        <input
          type="checkbox"
          checked={verified}
          onChange={(e) => filter(e.target.checked)}
        />
        Only tested symbols
      </label>
      <div className="symbol-grid">
        {result.map((s) => (
          <article key={s.name} className="symbol-item">
            <button
              className="symbol-main"
              aria-label={'Insert ' + s.name}
              onClick={() => insert(s.value)}
            >
              <strong>{s.value}</strong>
              <b>{s.name}</b>
              <small>
                {s.value.length} units · {s.status}
              </small>
            </button>
            <div className="buttons">
              <Favorite
                name={s.name}
                active={lib.favorites.includes('symbol:' + s.value)}
                toggle={() => fav('symbol:' + s.value)}
              />
              <IconButton
                title={'Copy ' + s.name}
                onClick={() => void clipboard(s.value, notice)}
              >
                <Copy />
              </IconButton>
            </div>
          </article>
        ))}
      </div>
      {!result.length && (
        <p>No matching symbols. Try another name or category.</p>
      )}
    </div>
  )
}
export function Frames({
  lib,
  fav,
  save,
  editor,
  notice,
  doc,
}: { editor: Editor; doc: Caption } & LibraryProps) {
  const [left, l] = useState('☆ '),
    [right, r] = useState(' ☆'),
    [name, n] = useState('Star frame'),
    [unknown, show] = useState(false),
    [filter, setFilter] = useState('All')
  const items = [
    ...frames,
    ...lib.assets
      .filter((a) => a.kind === 'frame')
      .map((a) => ({
        ...a,
        left: a.left!,
        right: a.right!,
        category: 'Custom',
        status: 'Unknown',
      })),
  ]
  const selected = editor.selected()
  const sample = plain(selected) || 'Caption'
  return (
    <div className="asset-content">
      <div className="filters">
        <label className="checkbox">
          <input
            type="checkbox"
            checked={unknown}
            onChange={(e) => show(e.target.checked)}
          />
          Include untested frames
        </label>
        <select
          aria-label="Frame collection"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {['All', 'Favorites', ...new Set(items.map((p) => p.category))].map(
            (x) => (
              <option key={x}>{x}</option>
            ),
          )}
        </select>
      </div>
      <div className="frame-grid">
        {items
          .filter(
            (f) =>
              (unknown ||
                f.status === 'Community-tested' ||
                f.category === 'Custom') &&
              (filter === 'All' ||
                filter === f.category ||
                (filter === 'Favorites' &&
                  lib.favorites.includes('frame:' + f.name))),
          )
          .map((f, i) => (
            <div key={f.name + i} className="frame-item">
              <button
                onClick={() => {
                  editor.frame(f.left, f.right)
                  notice('Frame applied.')
                }}
              >
                <strong>
                  {f.left}
                  {sample.slice(0, 12)}
                  {f.right}
                </strong>
                <small>
                  {f.name} · +
                  {budget(
                    editor.previewSelection([
                      { text: f.left, color: null },
                      ...selected,
                      { text: f.right, color: null },
                    ]),
                  ).total - budget(doc).total}{' '}
                  units
                </small>
              </button>
              <Favorite
                name={f.name}
                active={lib.favorites.includes('frame:' + f.name)}
                toggle={() => fav('frame:' + f.name)}
              />
            </div>
          ))}
      </div>
      <h3>Dividers</h3>
      <div className="buttons">
        {symbols
          .filter(
            (s) =>
              s.category === 'Dividers' &&
              (unknown || s.status === 'Community-tested'),
          )
          .map((s) => (
            <button
              className="secondary"
              key={s.name}
              title={s.name}
              onClick={() => editor.insert(s.value)}
            >
              {s.value} <small>{s.value.length} units</small>
            </button>
          ))}
      </div>
      <h3>Custom frame</h3>
      <div className="field-row">
        <label>
          Opening
          <input
            maxLength={64}
            value={left}
            onChange={(e) => l(e.target.value)}
          />
        </label>
        <label>
          Closing
          <input
            maxLength={64}
            value={right}
            onChange={(e) => r(e.target.value)}
          />
        </label>
      </div>
      <label>
        Frame name
        <input
          maxLength={100}
          value={name}
          onChange={(e) => n(e.target.value)}
        />
      </label>
      <div className="buttons">
        <button className="primary" onClick={() => editor.frame(left, right)}>
          Apply frame
        </button>
        <button
          className="secondary"
          disabled={!name.trim()}
          onClick={() =>
            save({ name: name.trim(), kind: 'frame', left, right })
          }
        >
          Save frame
        </button>
      </div>
      <p className="hint">
        Wraps the selection or the whole caption. Current output uses{' '}
        {budget(doc).total} units.
      </p>
    </div>
  )
}
export function Templates({
  lib,
  fav,
  notice,
  open,
}: { open: (doc: Caption, name: string) => void } & LibraryProps) {
  const [query, search] = useState(''),
    [category, filter] = useState('All'),
    [active, choose] = useState<(typeof templates)[number] | null>(null),
    [fields, setFields] = useState<Record<string, string>>({}),
    [body, setBody] = useState('')
  const found = templates.filter(
    (t) =>
      (category === 'All' ||
        t.category === category ||
        (category === 'Favorites' &&
          lib.favorites.includes('template:' + t.name))) &&
      (t.name + t.text).toLowerCase().includes(query.toLowerCase()),
  )
  function edit(t: (typeof templates)[number]) {
    choose(t)
    setBody(t.text)
    setFields({})
  }
  const doc = active
    ? [
        {
          text: body.replace(/\{([^}]+)\}/g, (_, key) => fields[key] ?? key),
          color: active.color,
        },
      ]
    : []
  return (
    <div className="asset-content">
      <div className="filters">
        <SearchBox value={query} change={search} label="Search templates" />
        <select
          aria-label="Template category"
          value={category}
          onChange={(e) => filter(e.target.value)}
        >
          {[
            'All',
            'Favorites',
            ...new Set(templates.map((t) => t.category)),
          ].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="template-grid">
        {found.map((t) => (
          <article className="template-item" key={t.name}>
            <div className="subheading">
              <small>{t.category}</small>
              <Favorite
                name={t.name}
                active={lib.favorites.includes('template:' + t.name)}
                toggle={() => fav('template:' + t.name)}
              />
            </div>
            <h3>{t.name}</h3>
            <p className="template-quote" style={{ color: t.color }}>
              {t.text}
            </p>
            <div className="buttons">
              <button className="text-btn" onClick={() => edit(t)}>
                <Sparkles size={14} />
                Customize
              </button>
              <IconButton
                title={'Copy ' + t.name}
                onClick={() =>
                  budget([{ text: t.text, color: t.color }]).valid &&
                  void clipboard(
                    budget([{ text: t.text, color: t.color }]).raw,
                    notice,
                  )
                }
              >
                <Copy />
              </IconButton>
            </div>
          </article>
        ))}
      </div>
      {!found.length && <p>No matching templates.</p>}
      {active && (
        <Dialog title={active.name} close={() => choose(null)}>
          <label>
            Caption
            <textarea
              value={body}
              maxLength={4096}
              onChange={(e) => setBody(e.target.value)}
            />
          </label>
          {[
            ...new Set(Array.from(body.matchAll(/\{([^}]+)\}/g), (m) => m[1])),
          ].map((f) => (
            <label key={f}>
              {f}
              <input
                value={fields[f] ?? f}
                onChange={(e) => setFields({ ...fields, [f]: e.target.value })}
              />
            </label>
          ))}
          <div className="paper">
            <Words doc={doc} />
          </div>
          <p className="hint">
            {budget(doc).total} / 92 units. Opening replaces the editor text.
            Undo restores it.
          </p>
          <div className="buttons">
            <button
              className="primary"
              onClick={() => {
                open(doc, active.name)
                choose(null)
              }}
            >
              <Bookmark size={15} />
              Open in editor
            </button>
            <button
              disabled={!budget(doc).valid}
              className="secondary"
              onClick={() => void clipboard(budget(doc).raw, notice)}
            >
              Copy caption
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
