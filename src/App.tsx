import { QuickSymbols } from './components/QuickSymbols'
import {
  defaultColorTarget,
  gradientTargets,
  type GradientTarget,
  type ColorTarget,
} from './core/color-target'
import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  BookmarkPlus,
  Share2,
  Check,
  Undo2,
  Redo2,
  RemoveFormatting,
  ScanText,
  Trash2,
  Code2,
  Type,
  ImagePlus,
  Eye,
  Copy,
  WandSparkles,
  Orbit,
  CloudCheck,
  ChevronRight,
  Plus,
} from 'lucide-react'
import {
  budget,
  parse,
  serialize,
  sample,
  plain,
  short,
  profile,
  type Caption,
} from './core/format'
import { paint, stopsFrom, type Gradient } from './core/gradient'
import { optimize, qualities, type Quality } from './core/optimizer'
import {
  defaultGradient,
  emptyLibrary,
  updateLibrary,
  readDesign,
  encodeShare,
  decodeShare,
  recent,
  type Asset,
  type Creation,
  type Design,
  type Library,
} from './core/library'
import { gradients, palettes, frames, templates } from './core/catalog'
import { useEditor } from './components/useEditor'
import { assetUrl, Dialog, IconButton, Words, copyText } from './components/ui'
import { GradientPanel } from './components/GradientPanel'
import { Colors, Symbols, Frames, Templates } from './components/Assets'
import { Extractor } from './components/Extractor'
import { Creations } from './components/Creations'
import { Help } from './components/Help'
import { StudioIcon } from './components/StudioIcon'
import './style.css'

const nav = [
  { name: 'Editor', icon: 'caption' },
  { name: 'Palettes', icon: 'palettes' },
  { name: 'Symbols', icon: 'symbols' },
  { name: 'Templates', icon: 'templates' },
  { name: 'My creations', icon: 'creations' },
] as const
const tabs = [
  { name: 'Solid color', icon: 'solid' },
  { name: 'Gradients', icon: 'gradient' },
  { name: 'Frames', icon: 'frame' },
  { name: 'Templates', icon: 'templates' },
] as const
const slug = (s: string) => s.toLowerCase().replaceAll(' ', '-')
const route = () =>
  [...nav.map((n) => n.name), 'Help'].find(
    (n) => location.hash === '#/' + slug(n),
  ) ?? 'Editor'
const draftKey = 'petit-studio.draft.v1'
const initialGradient = {
  ...defaultGradient,
  stops: stopsFrom(gradients[0].colors),
}
function boot() {
  try {
    const raw = localStorage.getItem(draftKey)
    if (raw) {
      const a = JSON.parse(raw)
      return {
        design: readDesign(a),
        id: typeof a.id === 'string' ? a.id : null,
        problem: '',
      }
    }
  } catch {
    return {
      design: {
        doc: sample,
        name: 'Starsea greeting',
        destination: 'minicorner' as const,
        gradient: initialGradient,
      },
      id: null,
      problem:
        'Draft storage is unavailable or damaged. Save a creation to keep your work.',
    }
  }
  return {
    design: {
      doc: sample,
      name: 'Starsea greeting',
      destination: 'minicorner' as const,
      gradient: initialGradient,
    },
    id: null,
    problem: '',
  }
}
type Modal =
  | 'save'
  | 'share'
  | 'open-share'
  | 'optimize'
  | 'extract'
  | 'clear'
  | 'preview'
  | 'manual-copy'
  | null
export default function App() {
  const [start] = useState(boot),
    [doc, setDoc] = useState<Caption>(start.design.doc),
    [gradientTarget, setGradientTarget] = useState<GradientTarget>(
      gradientTargets[0],
    ),
    [gradient, setGradient] = useState<Gradient>(start.design.gradient),
    [name, setName] = useState(start.design.name),
    [id, setId] = useState<string | null>(start.id)
  const [page, setPage] = useState(route),
    [tab, setTab] = useState('Solid color'),
    [lib, setLib] = useState<Library>(emptyLibrary),
    [message, notice] = useState(start.problem),
    [modal, setModal] = useState<Modal>(null),
    [history, setHistory] = useState({ undo: false, redo: false }),
    [advanced, advancedMode] = useState(false),
    [raw, setRaw] = useState(''),
    [rawError, rawWarn] = useState(''),
    [label, setLabel] = useState(''),
    [share, setShare] = useState(''),
    [shared, setShared] = useState<Design | null>(null),
    [mode, quality] = useState<Quality>('Balanced'),
    [approx, approximate] = useState(false),
    [draftStatus, status] = useState(
      start.problem ? 'Draft unavailable' : 'Draft saved',
    ),
    [theme, chooseTheme] = useState(
      document.documentElement.dataset.preference ?? 'System',
    ),
    [mobileNav, setMobileNav] = useState(false),
    [copied, confirmCopy] = useState(false),
    [update, setUpdate] = useState<ServiceWorkerRegistration | null>(null)
  const rawEdit = useRef(false)
  const navLinks = useRef<HTMLElement>(null)
  const navToggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (mobileNav) {
      const links = navLinks.current
      const first =
        links?.querySelector<HTMLAnchorElement>('[aria-current="page"]') ??
        links?.querySelector('a')
      first?.focus()
    }
  }, [mobileNav])
  const editor = useEditor(
      start.design.doc,
      (next) => {
        setDoc(next)
        if (advanced && !rawEdit.current) {
          setRaw(serialize(next))
          rawWarn('')
        }
      },
      setHistory,
      notice,
    ),
    toast = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const b = budget(doc)
  const design: Design = { name, doc, gradient, destination: 'minicorner' }
  function tell(s: string) {
    clearTimeout(toast.current)
    notice(s)
    toast.current = setTimeout(() => notice(''), 4800)
  }
  const designRef = useRef({ design, id })
  designRef.current = { design, id }
  const changed = useRef(false)
  useEffect(() => {
    if (!changed.current) {
      changed.current = true
      return
    }
    status('Saving draft…')
    function write() {
      try {
        localStorage.setItem(
          draftKey,
          JSON.stringify({
            ...designRef.current.design,
            id: designRef.current.id,
          }),
        )
        status('Draft saved')
      } catch {
        status('Draft could not be saved')
      }
    }
    const t = setTimeout(write, 230)
    window.addEventListener('pagehide', write)
    const hidden = () => {
      if (document.visibilityState === 'hidden') write()
    }
    document.addEventListener('visibilitychange', hidden)
    return () => {
      clearTimeout(t)
      window.removeEventListener('pagehide', write)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [doc, name, gradient, id])
  useEffect(() => {
    updateLibrary()
      .then(setLib)
      .catch(() =>
        tell(
          'Personal library storage is unavailable. You can still edit and copy.',
        ),
      )
    const refresh = () => {
      void updateLibrary()
        .then(setLib)
        .catch(() => {})
    }
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [])
  useEffect(() => {
    function sync() {
      setPage(route())
      setMobileNav(false)
      if (location.hash.startsWith('#/share/')) {
        try {
          setShared(decodeShare(location.hash.slice(8)))
          setModal('open-share')
        } catch (e) {
          tell((e as Error).message)
          location.replace('#/editor')
        }
      }
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    function sync() {
      document.documentElement.dataset.theme =
        theme === 'System'
          ? media.matches
            ? 'dark'
            : 'light'
          : theme.toLowerCase()
      document.documentElement.dataset.preference = theme
    }
    sync()
    try {
      localStorage.setItem('petit-studio.theme', theme)
    } catch {
      /* Session theme still applies. */
    }
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [theme])
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    let mounted = true
    void navigator.serviceWorker
      .register(assetUrl('sw.js'), { scope: import.meta.env.BASE_URL })
      .then((reg) => {
        if (reg.waiting && mounted) setUpdate(reg)
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing
          worker?.addEventListener('statechange', () => {
            if (
              worker.state === 'installed' &&
              navigator.serviceWorker.controller &&
              mounted
            )
              setUpdate(reg)
          })
        })
      })
      .catch(() => tell('Offline setup is unavailable in this browser.'))
    return () => {
      mounted = false
    }
  }, [])
  function navigate(s: string) {
    location.hash = '/' + slug(s)
    setPage(s)
    setMobileNav(false)
  }
  async function change(fn: (l: Library) => Library) {
    try {
      const value = await updateLibrary(fn)
      setLib(value)
      return true
    } catch (e) {
      tell('Library change could not be saved. ' + (e as Error).message)
      return false
    }
  }
  function fav(key: string) {
    void change((l) => ({
      ...l,
      favorites: l.favorites.includes(key)
        ? l.favorites.filter((x) => x !== key)
        : [...l.favorites, key],
    }))
  }
  async function saveAsset(a: Asset) {
    if (
      await change((l) => {
        let n = a.name,
          i = 2
        const reserved =
          a.kind === 'gradient'
            ? gradients
            : a.kind === 'frame'
              ? frames
              : palettes
        while (
          reserved.some((x) => x.name === n) ||
          l.assets.some((x) => x.kind === a.kind && x.name === n)
        )
          n = a.name + ' ' + i++
        return { ...l, assets: [...l.assets, { ...a, name: n }] }
      })
    )
      tell('Saved to My creations.')
  }
  const lp = { lib, fav, save: saveAsset, notice: tell }
  function resetRaw() {
    advancedMode(false)
    rawWarn('')
  }
  function fromLibrary(d: Design, creationId: string | null = null) {
    editor.load(d.doc)
    setGradient(d.gradient)
    setName(d.name)
    setId(creationId)
    resetRaw()
    navigate('Editor')
  }
  function applyColor(c: string, target: ColorTarget = defaultColorTarget) {
    const feedback = editor.applyInk(c, target)
    resetRaw()
    void change((l) => ({ ...l, recentColors: recent(l.recentColors, c) }))
    tell(feedback)
    if (target === defaultColorTarget) {
      if (page === 'Editor' && !advanced && !modal) editor.focus()
      else {
        navigate('Editor')
        requestAnimationFrame(() => editor.focus())
      }
    }
  }
  function insert(s: string) {
    editor.insert(s)
    resetRaw()
    void change((l) => ({ ...l, recentSymbols: recent(l.recentSymbols, s) }))
    tell('Symbol inserted.')
  }
  function applyGradient(fit = false) {
    const range = editor.gradientRange(gradientTarget)
    const text = plain(editor.selected(range))
    if (!text) {
      tell(
        gradientTarget === 'Selection only'
          ? 'Select text to apply the gradient.'
          : gradientTarget === 'Word or selection'
            ? 'Click a word or select text to apply the gradient.'
            : 'Write a caption before applying a gradient.',
      )
      return
    }
    let g = gradient
    if (fit) {
      if (b.visible > profile.limit) {
        tell('The visible text exceeds the budget. Shorten your caption first.')
        return
      }
      let steps = g.steps
      while (
        steps >= 2 &&
        !budget(editor.previewSelection(paint(text, { ...g, steps }), range))
          .valid
      )
        steps--
      if (steps < 2) {
        tell(
          'Two stops do not fit. Optimize the caption or choose a shorter selection.',
        )
        return
      }
      g = { ...g, steps }
      setGradient(g)
    }
    editor.applyGradient(range, paint(text, g))
    resetRaw()
    tell('Gradient applied.')
  }
  async function copyCaption(override = false) {
    if (!override && !b.valid) return
    try {
      await copyText(b.raw)
      confirmCopy(true)
      setTimeout(() => confirmCopy(false), 2000)
      tell('Formatted caption copied.')
      const c = {
        ...design,
        id: crypto.randomUUID(),
        updated: new Date().toISOString(),
      }
      void change((l) => ({
        ...l,
        copied: [
          c,
          ...l.copied.filter((x) => serialize(x.doc) !== b.raw),
        ].slice(0, 12),
      }))
    } catch {
      setModal('manual-copy')
    }
  }
  function showSave() {
    setLabel(name)
    setModal('save')
  }
  async function saveCreation(duplicate = false) {
    const newId = (!duplicate && id) || crypto.randomUUID()
    const c = {
      ...design,
      id: newId,
      name: label.trim() || 'Untitled caption',
      updated: new Date().toISOString(),
    }
    if (
      await change((l) => ({
        ...l,
        creations: [c, ...l.creations.filter((x) => x.id !== newId)],
      }))
    ) {
      setId(newId)
      setName(c.name)
      setModal(null)
      tell('Creation saved.')
    }
  }
  function openShare() {
    try {
      setShare(location.origin + location.pathname + encodeShare(design))
      setModal('share')
    } catch (e) {
      tell((e as Error).message)
    }
  }
  function close() {
    setModal(null)
    if (location.hash.startsWith('#/share/')) navigate('Editor')
  }
  function useAsset(key: string) {
    const idx = key.indexOf(':'),
      kind = key.slice(0, idx),
      value = key.slice(idx + 1)
    navigate('Editor')
    if (kind === 'color') {
      applyColor(value)
      setTab('Solid color')
    } else if (kind === 'symbol') {
      insert(value)
      setTab('Solid color')
    } else if (kind === 'frame') {
      const f =
        frames.find((x) => x.name === value) ??
        lib.assets.find((x) => x.kind === 'frame' && x.name === value)
      if (f) editor.frame(f.left!, f.right!)
      setTab('Frames')
    } else if (kind === 'template') {
      const t = templates.find((x) => x.name === value)
      if (t)
        fromLibrary({
          ...design,
          doc: [{ text: t.text, color: t.color }],
          name: t.name,
        })
    } else if (kind === 'gradient') {
      const g = gradients.find((x) => x.name === value),
        a = lib.assets.find((x) => x.kind === 'gradient' && x.name === value)
      if (g || a)
        setGradient(a?.gradient ?? { ...gradient, stops: stopsFrom(g!.colors) })
      setTab('Gradients')
    } else if (kind === 'palette') {
      const a =
        lib.assets.find((x) => x.kind === 'palette' && x.name === value) ??
        palettes.find((x) => x.name === value)
      if (a?.colors?.length === 1) {
        applyColor(a.colors[0])
        setTab('Solid color')
      } else if (a?.colors) {
        setGradient({ ...gradient, stops: stopsFrom(a.colors.slice(0, 8)) })
        setTab('Gradients')
        tell('Palette loaded as gradient stops.')
      }
    }
  }
  const optimized = modal === 'optimize' ? optimize(doc, mode, approx) : doc,
    ob = budget(optimized)
  const gamePreview = (
    <div className="scene">
      <div className="post-paper">
        <div className="post-head">
          <img
            src={assetUrl('minicorner-pinwheel.webp')}
            width="29"
            height="26"
            alt=""
          />
          <span>MiniCorner</span>
        </div>
        <Words doc={doc} />
      </div>
    </div>
  )
  const gradPanel = (
    <GradientPanel
      value={gradient}
      set={setGradient}
      target={gradientTarget}
      setTarget={setGradientTarget}
      apply={applyGradient}
      {...lp}
    />
  )
  const symbolPanel = <Symbols {...lp} insert={insert} />
  const templatePanel = (
    <Templates
      {...lp}
      open={(d, n) => fromLibrary({ ...design, doc: d, name: n })}
    />
  )
  function renderTab(t: string) {
    if (t === 'Gradients') return gradPanel
    if (t === 'Solid color')
      return (
        <Colors
          {...lp}
          apply={applyColor}
          extract={() => setModal('extract')}
        />
      )
    if (t === 'Frames') return <Frames {...lp} doc={doc} editor={editor} />
    return templatePanel
  }
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to workspace
      </a>
      <header className="topbar">
        <div className="topinner">
          <a className="brand" href="#/editor">
            <img src={assetUrl('brand/favicon.svg')} alt="" />
            <span>Petit Studio</span>
          </a>
          <nav
            id="studio-navigation"
            ref={navLinks}
            aria-label="Main navigation"
            className={mobileNav ? 'open' : ''}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && mobileNav) {
                setMobileNav(false)
                navToggle.current?.focus()
              }
            }}
          >
            {nav.map(({ name, icon }) => (
              <a
                href={'#/' + slug(name)}
                key={name}
                aria-current={page === name ? 'page' : undefined}
                onClick={() => setMobileNav(false)}
              >
                <StudioIcon kind={icon} placement="header" />
                {name}
              </a>
            ))}
          </nav>
          <div className="header-tools">
            <label className="theme" title="Theme">
              <StudioIcon
                kind={
                  theme === 'Dark'
                    ? 'dark'
                    : theme === 'Light'
                      ? 'light'
                      : 'system'
                }
                placement="header"
              />
              <span>{theme}</span>
              <ChevronDown size={13} />
              <select
                aria-label="Theme"
                value={theme}
                onChange={(e) => chooseTheme(e.target.value)}
              >
                <option>System</option>
                <option>Light</option>
                <option>Dark</option>
              </select>
            </label>
            <IconButton
              title="Compatibility and help"
              onClick={() => navigate('Help')}
            >
              <StudioIcon kind="help" placement="header" />
            </IconButton>
            <button
              className="mobile-menu icon-button"
              ref={navToggle}
              aria-label={mobileNav ? 'Close navigation' : 'Open navigation'}
              aria-controls="studio-navigation"
              aria-expanded={mobileNav}
              onClick={() => setMobileNav(!mobileNav)}
            >
              <StudioIcon
                kind={mobileNav ? 'close' : 'menu'}
                placement="header"
              />
            </button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <div className="page-head">
          <div>
            <div className="breadcrumb">
              <Orbit size={14} />
              Workspace <ChevronRight size={12} />
              {page}
            </div>
            <h1>
              {page === 'Editor'
                ? 'Caption editor'
                : page === 'Help'
                  ? 'Compatibility & help'
                  : page}
            </h1>
            <p>
              {page === 'Editor'
                ? 'Make every word a little more magical.'
                : page === 'Palettes'
                  ? 'Find a color story for your next caption.'
                  : page === 'Symbols'
                    ? 'Find a little detail to add to your caption.'
                    : page === 'Templates'
                      ? 'Start with a caption and make it yours.'
                      : page === 'My creations'
                        ? 'Your saved captions, favorites, and custom collections.'
                        : 'Formatting evidence and a guide to your studio.'}
            </p>
          </div>
          {page === 'Editor' && (
            <div className="buttons heading-actions">
              <button className="secondary" onClick={openShare}>
                <Share2 size={16} />
                Share
              </button>
              <button className="secondary save-action" onClick={showSave}>
                <BookmarkPlus size={16} />
                Save creation
              </button>
            </div>
          )}
        </div>
        <div hidden={page !== 'Editor'}>
          <div className="workspace">
            <div className="left-column">
              <section className="panel composer">
                <div className="panel-title">
                  <div className="title-with">
                    <StudioIcon kind="caption" />
                    <h2>Your caption</h2>
                  </div>
                  <div className="segmented">
                    <button
                      aria-pressed={!advanced}
                      onClick={() => {
                        if (rawError) {
                          tell(
                            'Correct the raw tags or discard your raw edits.',
                          )
                          return
                        }
                        advancedMode(false)
                      }}
                    >
                      <Type size={15} />
                      Visual
                    </button>
                    <button
                      aria-pressed={advanced}
                      onClick={() => {
                        if (!advanced) setRaw(b.raw)
                        advancedMode(true)
                      }}
                    >
                      <Code2 size={15} />
                      Code
                    </button>
                  </div>
                </div>
                <div className="writing-area" hidden={advanced}>
                  <div ref={editor.host} />
                </div>
                {advanced && (
                  <div className="raw-area">
                    <label>
                      Game formatting
                      <textarea
                        aria-label="Game formatting"
                        value={raw}
                        onChange={(e) => {
                          const s = e.target.value
                          setRaw(s)
                          try {
                            const parsed = parse(s)
                            rawEdit.current = true
                            try {
                              editor.load(parsed)
                            } finally {
                              rawEdit.current = false
                            }
                            rawWarn('')
                          } catch (err) {
                            rawWarn((err as Error).message)
                          }
                        }}
                      />
                    </label>
                    {!rawError && raw !== b.raw && (
                      <p className="hint">
                        Exported output <code>{b.raw}</code>
                      </p>
                    )}
                    {rawError && (
                      <p role="alert">
                        {rawError}{' '}
                        <button
                          className="text-btn"
                          onClick={() => {
                            setRaw(b.raw)
                            rawWarn('')
                          }}
                        >
                          Discard invalid edits
                        </button>
                      </p>
                    )}
                    <button
                      className="text-btn"
                      disabled={!!rawError}
                      onClick={() => void copyCaption(true)}
                    >
                      Copy raw output {b.valid ? '' : '(override budget)'}
                    </button>
                  </div>
                )}
                <div className="editor-foot">
                  <div className="buttons">
                    <QuickSymbols
                      library={lib}
                      insert={insert}
                      openLibrary={() => navigate('Symbols')}
                      focusEditor={() =>
                        requestAnimationFrame(() => editor.focus())
                      }
                    />
                    <i className="separator" />
                    <IconButton
                      title="Undo"
                      disabled={!history.undo}
                      onClick={() => {
                        editor.undo()
                        resetRaw()
                      }}
                    >
                      <Undo2 />
                    </IconButton>
                    <IconButton
                      title="Redo"
                      disabled={!history.redo}
                      onClick={() => {
                        editor.redo()
                        resetRaw()
                      }}
                    >
                      <Redo2 />
                    </IconButton>
                    <i className="separator" />
                    <IconButton
                      title="Select all text"
                      onClick={() => {
                        resetRaw()
                        requestAnimationFrame(() => editor.selectAll())
                      }}
                    >
                      <ScanText />
                    </IconButton>
                    <IconButton
                      title="Clear formatting"
                      onClick={() => {
                        editor.color(null)
                        resetRaw()
                      }}
                    >
                      <RemoveFormatting />
                    </IconButton>
                    <IconButton
                      title="Clear caption"
                      disabled={!doc.length}
                      onClick={() => setModal('clear')}
                    >
                      <Trash2 />
                    </IconButton>
                  </div>
                  <span className="draft">
                    <CloudCheck size={14} />
                    {draftStatus}
                  </span>
                </div>
              </section>
              <section className="panel toolbox">
                <div className="panel-title">
                  <div className="title-with">
                    <StudioIcon kind="tools" />
                    <h2>Styling tools</h2>
                  </div>
                  <button
                    className="icon-button"
                    title="Extract a palette"
                    aria-label="Extract a palette"
                    onClick={() => setModal('extract')}
                  >
                    <ImagePlus />
                  </button>
                </div>
                <div
                  className="tool-tabs"
                  role="group"
                  aria-label="Styling tools"
                >
                  {tabs.map(({ name, icon }) => (
                    <button
                      key={name}
                      aria-pressed={tab === name}
                      onClick={() => setTab(name)}
                    >
                      <StudioIcon kind={icon} placement="tool" />
                      {name}
                    </button>
                  ))}
                </div>
                {renderTab(tab)}
              </section>
            </div>
            <aside>
              <section className="panel preview">
                <div className="panel-title">
                  <div className="title-with">
                    <StudioIcon kind="preview" />
                    <h2>Live preview</h2>
                  </div>
                  <button
                    className="text-btn"
                    onClick={() => setModal('preview')}
                  >
                    Expand <Eye size={14} />
                  </button>
                </div>
                {gamePreview}
                <div className="export-strip">
                  <details className="budget-summary">
                    <summary>
                      <span>
                        <strong>{b.total}</strong> / {profile.limit} units{' '}
                        <ChevronDown size={13} />
                      </span>
                      <span className={b.issue ? 'count-over' : ''}>
                        {b.remaining < 0
                          ? -b.remaining + ' over limit'
                          : b.remaining + ' remaining'}
                      </span>
                    </summary>
                    <div className="count-details">
                      <span>
                        Visible text <b>{b.visible}</b>
                      </span>
                      <span>
                        Formatting <b>{b.overhead}</b>
                      </span>
                      <a href="#/help">How counting works</a>
                    </div>
                  </details>
                  <progress
                    aria-label="Character budget used"
                    max={profile.limit}
                    value={Math.min(profile.limit, b.total)}
                  />
                  {b.issue && <p className="warn">{b.issue}</p>}
                  <div className="export-actions">
                    <button
                      className="secondary"
                      disabled={!doc.length || !!rawError}
                      onClick={() => setModal('optimize')}
                    >
                      <WandSparkles size={16} />
                      Optimize
                    </button>
                    <button
                      className="primary"
                      disabled={!b.valid || !!rawError}
                      onClick={() => void copyCaption()}
                    >
                      {copied ? <Check size={17} /> : <Copy size={17} />}{' '}
                      {copied ? 'Copied' : 'Copy caption'}
                    </button>
                  </div>
                </div>
              </section>
            </aside>
          </div>
        </div>
        {page === 'Palettes' && (
          <div className="collection-panels">
            <section className="panel">
              <Colors
                {...lp}
                full
                apply={applyColor}
                extract={() => setModal('extract')}
              />
            </section>
            <section className="panel">
              <GradientPanel
                {...lp}
                value={gradient}
                set={setGradient}
                target={gradientTarget}
                setTarget={setGradientTarget}
                apply={applyGradient}
                large
              />
            </section>
          </div>
        )}
        {page === 'Symbols' && (
          <section className="panel collection">{symbolPanel}</section>
        )}
        {page === 'Templates' && (
          <section className="panel collection">{templatePanel}</section>
        )}
        {page === 'My creations' && (
          <Creations
            lib={lib}
            change={change}
            notice={tell}
            open={(c) =>
              fromLibrary(
                c,
                lib.creations.some((x) => x.id === c.id) ? c.id : null,
              )
            }
            useAsset={useAsset}
          />
        )}
        {page === 'Help' && <Help />}
      </main>
      <footer>
        <span>
          <img alt="" src={assetUrl('brand/favicon.svg')} />
          Petit Studio
        </span>
        <span className="creator-credit">
          Made by{' '}
          <img
            className="jd-light"
            src={assetUrl('brand/jd-light.webp')}
            alt="JD"
          />
          <img
            className="jd-dark"
            src={assetUrl('brand/jd-dark.webp')}
            alt="JD"
          />
        </span>
        <a href="#/help">Compatibility & help</a>
      </footer>
      {modal === 'extract' && (
        <Dialog title="Screenshot palette" close={close}>
          <Extractor
            notice={tell}
            save={saveAsset}
            color={(c) => {
              applyColor(c)
              close()
              navigate('Editor')
            }}
            gradient={(colors) => {
              setGradient({ ...gradient, stops: stopsFrom(colors) })
              setTab('Gradients')
              navigate('Editor')
              close()
              tell('Extracted colors loaded in gradient studio.')
            }}
          />
        </Dialog>
      )}
      {modal === 'save' && (
        <Dialog title="Save creation" close={close}>
          <label>
            Creation name
            <input
              autoFocus
              maxLength={120}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && label.trim()) void saveCreation()
              }}
            />
          </label>
          <div className="paper">
            <Words doc={doc} />
          </div>
          <div className="buttons">
            <button
              className="primary"
              disabled={!label.trim()}
              onClick={() => void saveCreation()}
            >
              Save creation
            </button>
            {id && (
              <button
                className="secondary"
                onClick={() => void saveCreation(true)}
              >
                <Plus size={14} />
                Save as copy
              </button>
            )}
          </div>
        </Dialog>
      )}
      {modal === 'share' && (
        <Dialog title="Share creation" close={close}>
          <p>
            Anyone with this link can open a copy of your caption and gradient
            settings.
          </p>
          <label>
            Creation link
            <input readOnly value={share} onFocus={(e) => e.target.select()} />
          </label>
          <div className="buttons">
            <button
              className="primary"
              onClick={async () => {
                try {
                  await copyText(share)
                  tell('Share link copied.')
                } catch {
                  tell('Select and copy the link above.')
                }
              }}
            >
              <Copy size={15} />
              Copy link
            </button>
            {typeof navigator.share === 'function' && (
              <button
                className="secondary"
                onClick={() =>
                  void navigator
                    .share({ title: name, url: share })
                    .catch((e) => {
                      if (e.name !== 'AbortError')
                        tell('Use Copy link to share.')
                    })
                }
              >
                Share via device
              </button>
            )}
          </div>
        </Dialog>
      )}
      {modal === 'open-share' && shared && (
        <Dialog title="Open shared creation" close={close}>
          <h3>{shared.name}</h3>
          <div className="paper">
            <Words doc={shared.doc} />
          </div>
          <p>Opening saves a copy of your current caption in My creations.</p>
          <div className="buttons">
            <button className="secondary" onClick={close}>
              Keep current draft
            </button>
            <button
              className="primary"
              onClick={async () => {
                if (doc.length) {
                  const c: Creation = {
                    ...design,
                    id: crypto.randomUUID(),
                    updated: new Date().toISOString(),
                  }
                  if (
                    !(await change((l) => ({
                      ...l,
                      creations: [c, ...l.creations],
                    })))
                  )
                    return
                }
                fromLibrary(shared)
                setModal(null)
              }}
            >
              Open shared caption
            </button>
          </div>
        </Dialog>
      )}
      {modal === 'clear' && (
        <Dialog title="Clear caption?" close={close}>
          <p>You can restore your caption with Undo.</p>
          <div className="buttons">
            <button className="secondary" onClick={close}>
              Cancel
            </button>
            <button
              className="primary"
              onClick={() => {
                editor.load([])
                resetRaw()
                close()
              }}
            >
              Clear caption
            </button>
          </div>
        </Dialog>
      )}
      {modal === 'optimize' && (
        <Dialog title="Optimize caption" close={close}>
          <label>
            Optimization mode
            <select
              value={mode}
              onChange={(e) => quality(e.target.value as Quality)}
            >
              {qualities.map((q) => (
                <option key={q}>{q}</option>
              ))}
            </select>
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={approx}
              onChange={(e) => approximate(e.target.checked)}
            />
            Allow approximate shorthand colors
          </label>
          <h4>Original · {b.total} units</h4>
          <div className="paper">
            <Words doc={doc} />
          </div>
          <h4>Optimized · {ob.total} units</h4>
          <div className="paper">
            <Words doc={optimized} />
          </div>
          <p>
            {b.total - ob.total} units saved ·{' '}
            {doc.filter((r) => r.color).length} →{' '}
            {optimized.filter((r) => r.color).length} colored runs.{' '}
            {ob.total > 92
              ? 'The text and line breaks alone exceed the budget. Shorten the caption to fit.'
              : (ob.issue ?? 'Fits the MiniCorner budget.')}
          </p>
          <details className="cost-details">
            <summary>Formatting costs</summary>
            <ul>
              {doc.map((run, i) => (
                <li key={i}>
                  {run.text.slice(0, 26) || 'Run'} ·{' '}
                  {short(run.color ?? profile.reset).length + 2} units per color
                  change
                </li>
              ))}
            </ul>
            <small>
              Consecutive identical colors share a prefix. Initial default text
              is free. Each line break adds three units beyond its visible unit.
            </small>
          </details>
          <button
            className="primary"
            disabled={!ob.valid}
            onClick={() => {
              editor.load(optimized)
              resetRaw()
              close()
              tell('Optimization applied. Undo restores the original.')
            }}
          >
            Apply optimization
          </button>
        </Dialog>
      )}
      {modal === 'preview' && (
        <Dialog title="MiniCorner preview" close={close}>
          {gamePreview}
          <p>
            Caption colors follow the export. The background and wrapping
            approximate the game.
          </p>
        </Dialog>
      )}
      {modal === 'manual-copy' && (
        <Dialog title="Copy formatted caption" close={close}>
          <p>
            Clipboard permission is unavailable. Select the output and use your
            system copy command.
          </p>
          <textarea
            aria-label="Formatted text to copy"
            readOnly
            value={b.raw}
            onFocus={(e) => e.target.select()}
          />
        </Dialog>
      )}
      {message && (
        <div className="toast" role="status">
          <span>{message}</span>
          <button aria-label="Dismiss notification" onClick={() => notice('')}>
            ×
          </button>
        </div>
      )}
      {update && (
        <div className="update">
          <span>A studio update is ready.</span>
          <button
            className="secondary"
            onClick={() => {
              try {
                localStorage.setItem(
                  draftKey,
                  JSON.stringify({ ...design, id }),
                )
                navigator.serviceWorker.addEventListener(
                  'controllerchange',
                  () => location.reload(),
                  { once: true },
                )
                update.waiting?.postMessage('activate')
              } catch {
                tell('Save your creation before refreshing.')
              }
            }}
          >
            Save draft & refresh
          </button>
        </div>
      )}
    </>
  )
}
