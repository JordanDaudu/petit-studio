import { useState } from 'react'
import {
  ChevronDown,
  Check,
  ChevronUp,
  Shuffle,
  FlipHorizontal2,
  Plus,
  Trash2,
  Save,
  SlidersHorizontal,
  WandSparkles,
  ArrowRightLeft,
  Copy,
  Heart,
} from 'lucide-react'
import { gradientTargets, type GradientTarget } from '../core/color-target'
import { gradients } from '../core/catalog'
import {
  type Gradient,
  stopsFrom,
  modes,
  checkGradient,
} from '../core/gradient'
import type { Asset, Library } from '../core/library'
import { Favorite, IconButton } from './ui'
export const gradientCss = (g: Gradient) =>
  'linear-gradient(105deg,' +
  [...g.stops]
    .sort((a, b) => a.at - b.at)
    .map((s) => s.color + ' ' + s.at + '%')
    .join(',') +
  ')'
export function GradientPanel({
  value,
  set,
  target,
  setTarget,
  apply,
  lib,
  fav,
  save,
  large = false,
}: {
  value: Gradient
  set: (g: Gradient) => void
  target: GradientTarget
  setTarget: (target: GradientTarget) => void
  apply: (fit?: boolean) => void
  lib: Library
  fav: (s: string) => void
  save: (a: Asset) => void
  large?: boolean
}) {
  const [expanded, expand] = useState(large),
    [fitToBudget, setFit] = useState(false),
    [all, showAll] = useState(large),
    [category, filter] = useState('All'),
    [selected, choose] = useState('Lavender haze'),
    [name, setName] = useState('My gradient')
  const presets = [
    ...gradients.map((p) => ({
      ...p,
      gradient: { ...value, stops: stopsFrom(p.colors) },
    })),
    ...lib.assets
      .filter((a) => a.kind === 'gradient')
      .map((a) => ({ name: a.name, category: 'Saved', gradient: a.gradient! })),
  ]
  const items = presets.filter(
    (p) =>
      category === 'All' ||
      (category === 'Favorites'
        ? lib.favorites.includes('gradient:' + p.name)
        : p.category === category),
  )
  function update(g: Gradient) {
    choose('Custom')
    set(g)
  }
  const current = (p: (typeof items)[number]) =>
    p.name === selected &&
    JSON.stringify(p.gradient.stops) === JSON.stringify(value.stops)
  return (
    <div className="gradient-panel">
      <div className="subheading">
        <h3>Gradient presets</h3>
        <button
          className="text-btn"
          onClick={() => {
            showAll(!all)
            filter('All')
          }}
        >
          {all ? 'Show fewer' : 'View all ' + presets.length}
          <ChevronDown size={14} />
        </button>
      </div>
      {all && (
        <label className="inline-label">
          Collection{' '}
          <select value={category} onChange={(e) => filter(e.target.value)}>
            {[
              'All',
              'Favorites',
              ...new Set(presets.map((p) => p.category)),
            ].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      )}
      <label className="inline-label">
        Color target
        <select
          value={target}
          onChange={(e) => setTarget(e.target.value as GradientTarget)}
        >
          {gradientTargets.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <div className="gradient-grid">
        {(all ? items : items.slice(0, 6)).map((p, i) => (
          <div
            className={'gradient-tile ' + (current(p) ? 'chosen' : '')}
            key={p.name + i}
          >
            <button
              className="preset"
              aria-pressed={current(p)}
              onClick={() => {
                choose(p.name)
                set(p.gradient)
              }}
            >
              <span
                className="swatch-art"
                style={{ background: gradientCss(p.gradient) }}
              >
                <svg
                  viewBox="0 0 160 54"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d={
                      i % 2
                        ? 'M-10 44 Q55 8 101 28 T172 3 M-10 51 Q54 14 102 35 T172 10'
                        : 'M-10 50 Q37 18 84 35 T175 5 M-10 57 Q37 24 85 42 T175 12'
                    }
                  />
                  <path
                    className="glint"
                    d="m116 10 1.5 3.5L121 15l-3.5 1.5L116 20l-1.5-3.5L111 15l3.5-1.5z M35 26l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"
                  />
                </svg>
                {current(p) && (
                  <span className="selected-check">
                    <Check size={12} />
                  </span>
                )}
              </span>
              <span>{p.name}</span>
            </button>
            {all && (
              <Favorite
                name={p.name}
                active={lib.favorites.includes('gradient:' + p.name)}
                toggle={() => fav('gradient:' + p.name)}
              />
            )}
          </div>
        ))}
      </div>
      {items.length === 0 && (
        <p className="hint">Favorite a gradient to find it here.</p>
      )}
      <div className="gradient-actions">
        <button
          className="secondary"
          onClick={() => expand(!expanded)}
          aria-expanded={expanded}
        >
          <SlidersHorizontal size={16} />
          Customize{' '}
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        <button className="primary" onClick={() => apply(fitToBudget)}>
          <WandSparkles size={16} />
          Apply gradient
        </button>
      </div>
      {expanded && (
        <div className="advanced-controls">
          <div className="subheading">
            <h3>Color stops</h3>
            <div className="buttons">
              <IconButton
                title="Reverse gradient"
                onClick={() =>
                  update({
                    ...value,
                    stops: [...value.stops]
                      .reverse()
                      .map((s) => ({ ...s, at: 100 - s.at })),
                  })
                }
              >
                <FlipHorizontal2 />
              </IconButton>
              <IconButton
                title="Random gradient"
                onClick={() => {
                  const hue = Math.random() * Math.PI * 2
                  const colors = Array.from(
                    { length: 3 },
                    (_, i) =>
                      '#' +
                      [0, 2, 4]
                        .map((channel) =>
                          Math.round(
                            150 + 65 * Math.cos(hue + i * 0.8 + channel),
                          )
                            .toString(16)
                            .padStart(2, '0'),
                        )
                        .join(''),
                  )
                  update({ ...value, stops: stopsFrom(colors) })
                }}
              >
                <Shuffle />
              </IconButton>
              <IconButton
                title="Reset gradient"
                onClick={() => {
                  choose(presets[0].name)
                  set({ ...presets[0].gradient, mode: 'Letter', steps: 6 })
                }}
              >
                <ArrowRightLeft />
              </IconButton>
            </div>
          </div>
          <div
            className="gradient-strip"
            style={{ background: gradientCss(value) }}
          />
          {value.stops.map((s, i) => (
            <div className="stop-row" key={i}>
              <input
                aria-label={'Stop ' + (i + 1) + ' color'}
                type="color"
                value={s.color}
                onChange={(e) =>
                  update({
                    ...value,
                    stops: value.stops.map((v, j) =>
                      i === j ? { ...v, color: e.target.value } : v,
                    ),
                  })
                }
              />
              <input
                type="range"
                min="0"
                max="100"
                aria-label={'Stop ' + (i + 1) + ' position'}
                value={s.at}
                onChange={(e) =>
                  update({
                    ...value,
                    stops: value.stops.map((v, j) =>
                      i === j ? { ...v, at: +e.target.value } : v,
                    ),
                  })
                }
              />
              <input
                type="number"
                min="0"
                max="100"
                aria-label={'Stop ' + (i + 1) + ' percent'}
                value={s.at}
                onChange={(e) =>
                  update({
                    ...value,
                    stops: value.stops.map((v, j) =>
                      i === j
                        ? {
                            ...v,
                            at: Math.max(0, Math.min(100, +e.target.value)),
                          }
                        : v,
                    ),
                  })
                }
              />
              <span>%</span>
              <IconButton
                title={'Remove stop ' + (i + 1)}
                disabled={value.stops.length <= 2}
                onClick={() =>
                  update({
                    ...value,
                    stops: value.stops.filter((_, j) => j !== i),
                  })
                }
              >
                <Trash2 />
              </IconButton>
            </div>
          ))}
          <button
            className="text-btn"
            disabled={value.stops.length >= 8}
            onClick={() =>
              update({
                ...value,
                stops: [...value.stops, { color: '#d89ab0', at: 50 }],
              })
            }
          >
            <Plus size={15} />
            Add stop
          </button>
          <div className="field-row">
            <label>
              Color by
              <select
                value={value.mode}
                onChange={(e) =>
                  update({ ...value, mode: e.target.value as Gradient['mode'] })
                }
              >
                {modes.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            <label>
              Transitions{' '}
              <input
                type="number"
                min="2"
                max="32"
                value={value.steps}
                onChange={(e) =>
                  update({
                    ...value,
                    steps: Math.max(2, Math.min(32, +e.target.value)),
                  })
                }
              />
            </label>
          </div>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={fitToBudget}
              onChange={(e) => setFit(e.target.checked)}
            />
            Fit transitions to the caption budget
          </label>
          <label>
            Gradient name
            <input
              value={name}
              maxLength={100}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <div className="buttons">
            <button
              className="secondary"
              onClick={() =>
                save({
                  kind: 'gradient',
                  name: name.trim() || 'My gradient',
                  gradient: checkGradient(value),
                })
              }
            >
              <Save size={15} />
              Save gradient
            </button>
            <IconButton
              title="Duplicate gradient"
              onClick={() =>
                save({
                  kind: 'gradient',
                  name: (name.trim() || 'Gradient') + ' copy',
                  gradient: checkGradient(value),
                })
              }
            >
              <Copy />
            </IconButton>
            <IconButton
              title="Favorite selected gradient"
              disabled={!presets.some(current)}
              active={lib.favorites.includes('gradient:' + selected)}
              onClick={() => fav('gradient:' + selected)}
            >
              <Heart />
            </IconButton>
          </div>
        </div>
      )}
    </div>
  )
}
