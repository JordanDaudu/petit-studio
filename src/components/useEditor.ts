import {
  wordRange,
  type GradientTarget,
  type ColorTarget,
} from '../core/color-target'
import { useEffect, useRef } from 'react'
import { Schema, Fragment, type Node as PMNode } from 'prosemirror-model'
import { EditorState, TextSelection, Plugin } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { keymap } from 'prosemirror-keymap'
import { baseKeymap } from 'prosemirror-commands'
import {
  history,
  undo,
  redo,
  undoDepth,
  redoDepth,
  closeHistory,
} from 'prosemirror-history'
import { merge, plain, MAX_TEXT, type Caption } from '../core/format'
const schema = new Schema({
  nodes: {
    doc: { content: 'paragraph' },
    paragraph: { content: 'text*', whitespace: 'pre', toDOM: () => ['p', 0] },
    text: { inline: true },
  },
  marks: {
    ink: {
      attrs: { color: {} },
      toDOM: (m) => ['span', { style: 'color:' + m.attrs.color }, 0],
    },
  },
})
const content = (runs: Caption) =>
  Fragment.fromArray(
    merge(runs).map((r) =>
      schema.text(
        r.text,
        r.color ? [schema.marks.ink.create({ color: r.color })] : [],
      ),
    ),
  )
function runs(node: PMNode): Caption {
  const r: Caption = []
  node.descendants((n) => {
    if (n.isText)
      r.push({
        text: n.text!,
        color:
          n.marks.find((m) => m.type === schema.marks.ink)?.attrs.color ?? null,
      })
  })
  return merge(r)
}
export function useEditor(
  initial: Caption,
  onChange: (doc: Caption) => void,
  onHistory: (h: { undo: boolean; redo: boolean }) => void,
  notice: (s: string) => void,
) {
  const host = useRef<HTMLDivElement>(null),
    editor = useRef<EditorView | null>(null)
  const callbacks = useRef({ onChange, onHistory, notice })
  callbacks.current = { onChange, onHistory, notice }
  const first = useRef(initial)
  useEffect(() => {
    if (!host.current) return
    const state = EditorState.create({
      schema,
      doc: schema.node('doc', null, [
        schema.node('paragraph', null, content(first.current)),
      ]),
      plugins: [
        history(),
        keymap({
          'Mod-z': undo,
          'Mod-Shift-z': redo,
          'Mod-y': redo,
          Enter: (s, d) => {
            d?.(s.tr.insertText('\n'))
            return true
          },
          'Shift-Enter': (s, d) => {
            d?.(s.tr.insertText('\n'))
            return true
          },
        }),
        keymap(baseKeymap),
        new Plugin({
          filterTransaction: (tr) => {
            if (tr.docChanged && tr.doc.textContent.length > MAX_TEXT) {
              callbacks.current.notice('Maximum editing length is 4,096 units.')
              return false
            }
            return true
          },
        }),
      ],
    })
    const view = new EditorView(host.current, {
      state,
      attributes: {
        role: 'textbox',
        'aria-label': 'Caption text',
        'aria-multiline': 'true',
        'data-placeholder': 'Write your MiniCorner caption…',
        spellcheck: 'true',
      },
      handlePaste: (v, e) => {
        if (!e.clipboardData) return false
        v.dispatch(
          v.state.tr.insertText(
            e.clipboardData.getData('text/plain').replace(/\r\n?/g, '\n'),
          ),
        )
        return true
      },
      dispatchTransaction(tr) {
        const s = view.state.apply(tr)
        view.updateState(s)
        if (tr.docChanged) callbacks.current.onChange(runs(s.doc))
        callbacks.current.onHistory({
          undo: undoDepth(s) > 0,
          redo: redoDepth(s) > 0,
        })
      },
    })
    editor.current = view
    return () => {
      editor.current = null
      view.destroy()
    }
  }, [])
  function bounds(allIfEmpty = true) {
    const v = editor.current!
    const { from, to, empty } = v.state.selection
    return empty && allIfEmpty
      ? [1, v.state.doc.content.size - 1]
      : [Math.max(1, from), Math.min(v.state.doc.content.size - 1, to)]
  }
  function replace(from: number, to: number, doc: Caption, select = false) {
    const v = editor.current!
    const tr = closeHistory(v.state.tr).replaceWith(from, to, content(doc))
    const end = from + plain(doc).length
    tr.setSelection(TextSelection.create(tr.doc, select ? from : end, end))
    v.dispatch(tr)
  }
  function selected(range?: number[]) {
    const v = editor.current
    if (!v) return []
    const [f, t] = range ?? bounds()
    return runs(v.state.doc.firstChild!.cut(f - 1, t - 1))
  }
  function previewSelection(doc: Caption, range?: number[]) {
    const view = editor.current
    if (!view) return []
    const [from, to] = range ?? bounds()
    return runs(view.state.tr.replaceWith(from, to, content(doc)).doc)
  }
  return {
    previewSelection,
    host,
    focus: () => editor.current?.focus(),
    selected,
    load: (r: Caption) => {
      const v = editor.current!
      replace(1, v.state.doc.content.size - 1, r)
    },
    applyInk: (color: string, target: ColorTarget) => {
      const v = editor.current!,
        mark = schema.marks.ink.create({ color })
      const tr = closeHistory(v.state.tr)
      let [from, to] = bounds(false)
      if (target === 'Whole caption') {
        from = 1
        to = v.state.doc.content.size - 1
      } else if (target === 'Word or selection' && from === to) {
        const range = wordRange(v.state.doc.textContent, from - 1)
        if (range) {
          from = range[0] + 1
          to = range[1] + 1
        }
      }
      if (from === to) {
        tr.setSelection(TextSelection.create(tr.doc, to))
        tr.addStoredMark(mark)
        v.dispatch(tr)
        return 'Next text will use this color.'
      }
      tr.addMark(from, to, mark)
      v.dispatch(tr)
      return target === 'Whole caption'
        ? 'Caption colored.'
        : v.state.selection.empty
          ? 'Word colored.'
          : 'Selected text colored.'
    },
    color: (c: string | null) => {
      const [f, t] = bounds()
      if (f === t) {
        const v = editor.current!
        v.dispatch(
          c
            ? v.state.tr.addStoredMark(schema.marks.ink.create({ color: c }))
            : v.state.tr.removeStoredMark(schema.marks.ink),
        )
        return
      }
      replace(
        f,
        t,
        selected().map((r) => ({ ...r, color: c })),
        true,
      )
    },
    gradientRange: (target: GradientTarget) => {
      const view = editor.current!
      if (target === 'Whole caption')
        return [1, view.state.doc.content.size - 1]
      const range = bounds(target === 'Selection or whole caption')
      if (target === 'Word or selection' && range[0] === range[1]) {
        const word = wordRange(view.state.doc.textContent, range[0] - 1)
        if (word) return word.map((offset) => offset + 1)
      }
      return range
    },
    applyGradient: (range: number[], painted: Caption) =>
      replace(range[0], range[1], painted, true),
    insert: (s: string) => {
      const v = editor.current!
      v.dispatch(closeHistory(v.state.tr).insertText(s))
    },
    frame: (left: string, right: string) => {
      const [f, t] = bounds()
      replace(
        f,
        t,
        [
          { text: left, color: null },
          ...selected(),
          { text: right, color: null },
        ],
        true,
      )
    },
    undo: () => {
      const v = editor.current!
      undo(v.state, v.dispatch)
    },
    redo: () => {
      const v = editor.current!
      redo(v.state, v.dispatch)
    },
    selectAll: () => {
      const v = editor.current!
      v.dispatch(
        v.state.tr.setSelection(
          TextSelection.create(v.state.doc, 1, v.state.doc.content.size - 1),
        ),
      )
      v.focus()
    },
  }
}
export type Editor = ReturnType<typeof useEditor>
