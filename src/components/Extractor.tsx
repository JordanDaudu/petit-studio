import { useEffect, useRef, useState } from 'react'
import {
  ImagePlus,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Copy,
  Palette,
} from 'lucide-react'
import { imageDimensions, maxBytes, validateImage } from '../core/extract'
import { asHex } from '../core/format'
import { type LibraryProps, clipboard } from './Assets'
import { IconButton } from './ui'
export function Extractor({
  save,
  notice,
  color,
  gradient,
}: { color: (c: string) => void; gradient: (c: string[]) => void } & Pick<
  LibraryProps,
  'save' | 'notice'
>) {
  const [img, setImg] = useState<HTMLImageElement | null>(null),
    [url, setUrl] = useState(''),
    [count, setCount] = useState(5),
    [colors, setColors] = useState<string[]>([]),
    [name, setName] = useState('Screenshot palette'),
    [status, setStatus] = useState(''),
    [busy, setBusy] = useState(false)
  const seq = useRef(0),
    canvas = useRef<HTMLCanvasElement>(null),
    file = useRef<HTMLInputElement>(null)
  useEffect(
    () => () => {
      seq.current++
    },
    [],
  )
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  async function load(f?: File) {
    if (!f) return
    const ticket = ++seq.current
    setStatus('')
    setBusy(true)
    setImg(null)
    setUrl('')
    setColors([])
    let objectUrl = ''
    try {
      validateImage(f.type, f.size)
      const [w, h] = imageDimensions(
        new Uint8Array(await f.slice(0, maxBytes).arrayBuffer()),
        f.type,
      )
      if (!w || !h || w * h > 32e6 || Math.max(w, h) > 16384)
        throw Error(
          'Choose an image under 32 megapixels and 16,384 pixels per side.',
        )
      objectUrl = URL.createObjectURL(f)
      const i = new Image()
      i.src = objectUrl
      await i.decode()
      if (ticket !== seq.current) {
        URL.revokeObjectURL(objectUrl)
        return
      }
      setUrl(objectUrl)
      setImg(i)
      setName(f.name.replace(/\.[^.]+$/, '').slice(0, 90) + ' palette')
    } catch (e) {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
      if (ticket === seq.current) {
        setStatus((e as Error).message)
        setBusy(false)
      }
    }
  }
  useEffect(() => {
    if (!img || !canvas.current) return
    const c = canvas.current,
      scale = Math.min(1, 128 / Math.max(img.width, img.height))
    c.width = Math.max(1, Math.round(img.width * scale))
    c.height = Math.max(1, Math.round(img.height * scale))
    const ctx = c.getContext('2d', { willReadFrequently: true })
    if (!ctx) {
      setBusy(false)
      setStatus('Canvas is unavailable.')
      return
    }
    ctx.drawImage(img, 0, 0, c.width, c.height)
    const pixels = ctx.getImageData(0, 0, c.width, c.height).data
    const worker = new Worker(
      new URL('../core/extract.worker.ts', import.meta.url),
      { type: 'module' },
    )
    setBusy(true)
    worker.onmessage = (e) => {
      setColors(e.data.colors ?? [])
      setStatus(e.data.error ?? '')
      setBusy(false)
    }
    worker.onerror = () => {
      setStatus('Color extraction failed. Choose another image.')
      setBusy(false)
    }
    worker.postMessage({ pixels, count }, [pixels.buffer])
    return () => worker.terminate()
  }, [img, count])
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const f = e.clipboardData?.files[0]
      if (f) {
        e.preventDefault()
        void load(f)
      }
    }
    document.addEventListener('paste', paste)
    return () => document.removeEventListener('paste', paste)
  }, [])
  function move(i: number, delta: number) {
    const a = [...colors]
    ;[a[i], a[i + delta]] = [a[i + delta], a[i]]
    setColors(a)
  }
  return (
    <div className="extractor">
      <p>
        Pick colors from an outfit, a garden, or a favorite view. Your image
        stays on this device.
      </p>
      <button
        className="dropzone"
        onClick={() => file.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          void load(e.dataTransfer.files[0])
        }}
      >
        <ImagePlus size={28} />
        <b>{img ? 'Choose another image' : 'Choose an image'}</b>
        <small>Drop or paste a PNG, JPEG, or WebP · up to 12 MB</small>
      </button>
      <input
        ref={file}
        aria-label="Upload screenshot"
        type="file"
        hidden
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          void load(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <canvas hidden ref={canvas} />
      {img && (
        <>
          <img
            className="extract-preview"
            alt="Uploaded screenshot. Click a pixel to add its color."
            src={url}
            onClick={(e) => {
              const c = canvas.current!,
                b = e.currentTarget.getBoundingClientRect(),
                ctx = c.getContext('2d')!
              const pixel = ctx.getImageData(
                Math.max(
                  0,
                  Math.min(
                    c.width - 1,
                    Math.floor(((e.clientX - b.left) / b.width) * c.width),
                  ),
                ),
                Math.max(
                  0,
                  Math.min(
                    c.height - 1,
                    Math.floor(((e.clientY - b.top) / b.height) * c.height),
                  ),
                ),
                1,
                1,
              ).data
              if (pixel[3] > 127)
                setColors(
                  [
                    ...new Set([...colors, asHex([...pixel].slice(0, 3))]),
                  ].slice(0, 24),
                )
            }}
          />
          <label className="inline-label">
            Palette size
            <select value={count} onChange={(e) => setCount(+e.target.value)}>
              {[3, 4, 5, 6, 8, 10, 12].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </>
      )}
      {busy && <p role="status">Extracting colors…</p>}
      {status && <p role="alert">{status}</p>}
      {colors.length > 0 && (
        <>
          <div className="extracted-list">
            {colors.map((c, i) => (
              <div key={c} className="extracted-row">
                <button
                  className="color-chip"
                  onClick={() => color(c)}
                  aria-label={'Apply extracted ' + c}
                >
                  <i style={{ background: c }} />
                  {c.toUpperCase()}
                </button>
                <IconButton
                  title={'Copy ' + c}
                  onClick={() => void clipboard(c, notice)}
                >
                  <Copy />
                </IconButton>
                <IconButton
                  title={'Move ' + c + ' earlier'}
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                >
                  <ArrowLeft />
                </IconButton>
                <IconButton
                  title={'Move ' + c + ' later'}
                  disabled={i === colors.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowRight />
                </IconButton>
                <IconButton
                  title={'Remove ' + c}
                  onClick={() => setColors(colors.filter((x) => x !== c))}
                >
                  <Trash2 />
                </IconButton>
              </div>
            ))}
          </div>
          <label>
            Palette name
            <input
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <div className="buttons">
            <button
              className="primary"
              onClick={() =>
                save({
                  name: name.trim() || 'Screenshot palette',
                  kind: 'palette',
                  colors,
                })
              }
            >
              <Palette size={15} />
              Save palette
            </button>
            <button
              className="secondary"
              disabled={colors.length < 2}
              onClick={() => gradient(colors.slice(0, 8))}
            >
              Use as gradient
            </button>
          </div>
        </>
      )}
    </div>
  )
}
