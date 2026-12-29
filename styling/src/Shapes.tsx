import { useSyncExternalStore, useState, useRef, useEffect, type PointerEvent } from 'react'
import type { ExtensionContext } from '@nesso-how/plugin'
import { kinds, decode, end, path, type Shape, type Kind, type Point } from './model'
import { Bar, Diagram } from './Diagram'
import { blank, locations, place, readFrame, type Target, type Frame, type Styles } from './styles'
import { exportPng } from './png'
import './Shapes.css'

const colors = ['#4779db', '#129880', '#db8440', '#d35376', '#9364d9']
const fontSize = (width: number) => (width === 2 ? 16 : width === 4 ? 22 : 30)
const icons = {
  Text: 'M4 7V4H20V7M12 4V20M8 20H16',
  Select: 'M4 3L19 13L12 14L8 20Z',
  Ring: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0',
  Ellipse: 'M2 12a10 6 0 1 0 20 0a10 6 0 1 0 -20 0',
  Rectangle: 'M5 5H19Q22 5 22 8V16Q22 19 19 19H5Q2 19 2 16V8Q2 5 5 5Z',
  Line: 'M4 20L20 4',
  Arrow: 'M4 20L20 4M10 4H20V14',
  Undo: 'M9 5L3 11L9 17M3 11H15Q21 11 21 20',
  Redo: 'M15 5L21 11L15 17M21 11H9Q3 11 3 20',
  Delete: 'M3 6H21M9 3H15M6 6L7 21H17L18 6M10 10V17M14 10V17',
  Refresh: 'M21 4V10H15M21 10A9 9 0 1 0 20 16',
}
type Drag = {
  start: Point
  base: Shape[]
  index: number
  mode: 'draw' | 'move' | 'a' | 'b' | 'pan'
  origin: Point
}
export function Styling(context: ExtensionContext) {
  const [styled, setStyled] = useState(true)
  const queue = useRef(Promise.resolve())
  return (
    <Workspace
      key={String(styled)}
      {...context}
      styled={styled}
      switchView={setStyled}
      queue={queue}
    />
  )
}
function Workspace({
  document: doc,
  images,
  storage,
  signal,
  files,
  styled,
  switchView,
  queue,
}: ExtensionContext & {
  styled: boolean
  switchView: (v: boolean) => void
  queue: { current: Promise<void> }
}) {
  const state = useSyncExternalStore(doc.subscribe, doc.getState)
  const graph = state.mapGraph
  const [styles, setStyles] = useState<Styles>(blank)
  const [target, choose] = useState<Target>({ type: 'node' })
  const [exportStatus, report] = useState('')
  const [busy, setBusy] = useState(false)
  const [bounds, setBounds] = useState('0 0 1000 600')
  const moving = useRef<{ id: string; origin: Point; start: Point; base: Styles } | null>(null)
  const storageKey = styled ? 'styling' : 'shapes'
  const appearance = JSON.stringify([state.colorScheme, state.theme])
  const dark = state.colorScheme === 'dark'
  const ink = (c: string) =>
    colors.includes(c) ? 'color-mix(in srgb, ' + c + ' 72%, ' + (dark ? 'white' : 'black') + ')' : c
  const renderId = useRef(0)
  const id = state.targetMapId
  const scope = id === null ? undefined : { kind: 'map' as const, id }
  const canvas = useRef<HTMLCanvasElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const [height, setHeight] = useState(600)
  const [tool, setTool] = useState<Kind | 'Select' | 'Text'>(styled ? 'Select' : 'Ring')
  const [color, setColor] = useState(colors[0])
  const [width, setWidth] = useState(2)
  const [items, setItems] = useState<Shape[]>([])
  const [selected, select] = useState(-1)
  const [past, setPast] = useState<Frame[]>([])
  const [future, setFuture] = useState<Frame[]>([])
  const [loading, load] = useState('Opening map…')
  const [status, setStatus] = useState('')
  const [zoom, setZoom] = useState(1)
  const [offset, pan] = useState({ x: 0, y: 0 })
  const [unit, setUnit] = useState(1)
  const drag = useRef<Drag | null>(null)

  const current = items[selected]
  const [editor, edit] = useState<{ at: Point; index: number; left: number; top: number } | null>(
    null,
  )
  const isText = tool === 'Text' || current?.kind === 'Text'
  function openText(at: Point, index: number) {
    const screen = new DOMPoint(at.x, at.y).matrixTransform(svg.current!.getScreenCTM()!)
    edit({ at, index, left: screen.x, top: screen.y })
  }
  function saveText(value: string) {
    if (!editor) return
    edit(null)
    const text = value.trim()
    const { at, index } = editor
    if (!text || items[index]?.text === text) return
    const label: Shape = { kind: 'Text', text, color, width, a: at, b: at }
    commit(index < 0 ? [...items, label] : items.map((s, i) => (i === index ? label : s)))
    select(index < 0 ? items.length : index)
    setTool('Select')
  }
  function frameMap(data: Styles, annotations: Shape[]) {
    const positions = locations(graph)
    for (const p of data.positions) if (positions.has(p.id)) positions.set(p.id, p)
    let x = Infinity,
      y = Infinity,
      r = -Infinity,
      b = -Infinity
    for (const p of [...positions.values(), ...annotations.flatMap((a) => [a.a, a.b])]) {
      x = Math.min(x, p.x)
      y = Math.min(y, p.y)
      r = Math.max(r, p.x)
      b = Math.max(b, p.y)
    }
    if (!Number.isFinite(x)) return
    const w = Math.max(520, r - x + 360),
      h = Math.max(310, b - y + 184)
    setBounds([(r + x - w) / 2, (b + y - h) / 2, w, h].join(' '))
  }
  function fit() {
    if (styled) frameMap(styles, items)
    pan({ x: 0, y: 0 })
    setZoom(1)
  }
  async function refresh(reset = true) {
    if (styled) {
      if (reset) fit()
      load(graph.concepts.length ? '' : 'Add a concept to start styling.')
      return
    }
    const request = ++renderId.current
    load('Rendering…')
    try {
      if (!doc.getState().mapGraph.concepts.length) {
        load('Add a concept, then refresh.')
        return
      }
      const image = await images.renderCanvas({ format: 'png', scale: 2 })
      const bytes = Uint8Array.from(atob(image.base64), (c) => c.charCodeAt(0))
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
      const el = canvas.current
      if (el && !signal.aborted && request === renderId.current) {
        el.width = bitmap.width
        el.height = bitmap.height
        el.getContext('2d')!.drawImage(bitmap, 0, 0)
        setHeight((1000 * bitmap.height) / bitmap.width)
        if (reset) fit()
        load('')
      }
      bitmap.close()
    } catch {
      if (request === renderId.current && !signal.aborted)
        load('Could not render this canvas. Try a smaller map or refresh.')
    }
  }
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (ready) void refresh(false)
    return () => {
      renderId.current++
    }
  }, [appearance, ready, graph])
  useEffect(() => {
    let live = true
    void queue.current
      .then(() => storage.list())
      .then((records) => {
        if (!live) return
        const record = records.find(
          (r) =>
            r.key === storageKey &&
            (id === null ? !r.scope : r.scope?.kind === 'map' && r.scope.id === id),
        )
        if (styled) {
          const frame = readFrame(record?.value)
          setStyles(frame.styles)
          setItems(frame.items)
          frameMap(frame.styles, frame.items)
        } else setItems(decode(record?.value))
        setReady(true)
      })
      .catch(() => {
        if (live) load('Could not open saved data. Reopen this tab.')
      })
    return () => {
      live = false
    }
  }, [storage, id])
  useEffect(() => {
    const el = svg.current!
    const resize = () => setUnit(1 / (el.getScreenCTM()?.a || 1))
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    resize()
    return () => observer.disconnect()
  }, [height, zoom, bounds])
  function save(frame: Frame) {
    report('')
    setItems(frame.items)
    setStyles(frame.styles)
    setStatus('Saving…')
    const task = queue.current.then(async () => {
      if (signal.aborted) return
      try {
        await storage.set(
          storageKey,
          styled ? { version: 1, ...frame } : { version: 1, items: frame.items },
          scope,
        )
        if (queue.current === task) setStatus('Saved')
      } catch {
        setStatus('Unsaved. Reopen Styling to reload')
      }
    })
    queue.current = task
  }
  function commit(next: Shape[], base = items, nextStyles = styles, baseStyles = styles) {
    setPast([...past.slice(-49), { items: base, styles: baseStyles }])
    setFuture([])
    save({ items: next, styles: nextStyles })
  }
  function history(redo = false) {
    const stack = redo ? future : past
    if (!stack.length || drag.current || moving.current) return
    select(-1)
    setPast(redo ? [...past, { items, styles }] : past.slice(0, -1))
    setFuture(redo ? future.slice(0, -1) : [...future, { items, styles }])
    save(stack.at(-1)!)
  }
  function remove() {
    if (current) {
      commit(items.filter((_, i) => i !== selected))
      select(-1)
    }
  }
  function style(c: string, w: number) {
    setColor(c)
    setWidth(w)
    if (current) commit(items.map((s, i) => (i === selected ? { ...s, color: c, width: w } : s)))
  }
  function point(e: PointerEvent) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.current!.getScreenCTM()!.inverse(),
    )
    return { x: p.x, y: p.y }
  }
  function start(e: PointerEvent<SVGSVGElement>) {
    if (loading || drag.current || moving.current || e.button > 1) return
    if (tool === 'Text' && e.button === 0) {
      e.preventDefault()
      openText(point(e), -1)
      return
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = point(e),
      target = e.target as SVGElement
    if (styled && tool === 'Select' && e.button === 0) {
      const selector = '[data-node],[data-edge]'
      const hit = e.altKey
        ? document
            .elementsFromPoint(e.clientX, e.clientY)
            .map((el) => el.closest<SVGGElement>(selector))
            .find(Boolean)
        : target.closest<SVGGElement>(selector)
      if (hit) {
        select(-1)
        const id = hit.dataset.node
        if (id !== undefined) {
          choose({ type: 'node', id })
          const pos = styles.positions.find((row) => row.id === id) ?? locations(graph).get(id)!
          moving.current = { id, origin: { x: pos.x, y: pos.y }, start: p, base: styles }
        } else choose({ type: 'edge', id: hit.dataset.edge })
        return
      }
      choose({ type: 'node' })
    }
    const index = Number(target.dataset.index ?? -1)
    const mode =
      e.button === 1
        ? 'pan'
        : tool !== 'Select'
          ? 'draw'
          : index < 0
            ? 'pan'
            : target.dataset.handle === 'a'
              ? 'a'
              : target.dataset.handle === 'b'
                ? 'b'
                : 'move'
    const i = mode === 'draw' ? items.length : index
    drag.current = {
      start: mode === 'pan' ? { x: e.clientX, y: e.clientY } : p,
      index: i,
      base: items,
      mode,
      origin: offset,
    }
    select(i)
    if (mode === 'draw' && tool !== 'Select' && tool !== 'Text')
      setItems([...items, { kind: tool, color, width, a: p, b: p }])
    else if (items[i]) {
      setColor(items[i].color)
      setWidth(items[i].width)
    }
  }
  function move(e: PointerEvent) {
    const node = moving.current
    if (node) {
      const p = point(e)
      setStyles(
        place(node.base, node.id, {
          x: node.origin.x + p.x - node.start.x,
          y: node.origin.y + p.y - node.start.y,
        }),
      )
      return
    }
    const d = drag.current
    if (!d) return
    if (d.mode === 'pan') {
      pan({ x: d.origin.x + e.clientX - d.start.x, y: d.origin.y + e.clientY - d.start.y })
      return
    }
    const p = point(e)
    const shift = (v: Point) => ({ x: v.x + p.x - d.start.x, y: v.y + p.y - d.start.y })
    setItems((list) =>
      list.map((s, i) => {
        if (i !== d.index) return s
        if (d.mode === 'move') {
          const old = d.base[i]
          return { ...old, a: shift(old.a), b: shift(old.b) }
        }
        return d.mode === 'a' ? { ...s, a: end(s.kind, s.b, p) } : { ...s, b: end(s.kind, s.a, p) }
      }),
    )
  }
  function finish(cancel = false) {
    const node = moving.current
    if (node) {
      moving.current = null
      if (cancel) setStyles(node.base)
      else if (styles !== node.base) commit(items, items, styles, node.base)
      return
    }
    const d = drag.current
    if (!d) return
    drag.current = null
    if (d.mode === 'pan') return
    const s = items[d.index],
      w = Math.abs(s.b.x - s.a.x),
      h = Math.abs(s.b.y - s.a.y)
    if (
      cancel ||
      (s.kind !== 'Text' &&
        (s.kind === 'Line' || s.kind === 'Arrow' ? Math.hypot(w, h) : Math.min(w, h)) < 4 * unit)
    ) {
      setItems(d.base)
      select(-1)
      return
    }
    if (items !== d.base) commit(items, d.base)
    setTool('Select')
  }
  function icon(name: keyof typeof icons, click: () => void, disabled = false, active?: boolean) {
    return (
      <button
        key={name}
        title={name}
        aria-label={name}
        aria-pressed={active}
        disabled={disabled}
        onClick={click}
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d={icons[name]} />
        </svg>
      </button>
    )
  }
  function scale(n: number) {
    const next = Math.max(0.25, Math.min(8, n))
    pan({ x: (offset.x * next) / zoom, y: (offset.y * next) / zoom })
    setZoom(next)
  }
  return (
    <section
      className="shapes"
      style={{ colorScheme: dark ? 'dark' : 'light' }}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
        if (e.key === 'Escape') {
          finish(true)
          select(-1)
          setTool('Select')
        }
        if (drag.current || moving.current) return
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault()
          remove()
        }
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault()
          history(e.shiftKey)
        }
      }}
    >
      <header>
        <select
          aria-label="View"
          disabled={(!ready && !loading.startsWith('Could not')) || busy || status === 'Saving…'}
          value={styled ? 'Styled' : 'Original'}
          onChange={(e) => switchView(e.target.value === 'Styled')}
        >
          <option>Styled</option>
          <option>Original</option>
        </select>
        <i />
        {(['Select', ...kinds, 'Text'] as const).map((k) =>
          icon(
            k,
            () => {
              choose({ type: 'node' })
              setTool(k)
              select(-1)
            },
            false,
            tool === k,
          ),
        )}
        <i />
        {colors.map((c) => (
          <button
            key={c}
            aria-label={'Ink ' + c}
            aria-pressed={color === c}
            onClick={() => style(c, width)}
          >
            <span style={{ width: 15, height: 15, borderRadius: '50%', background: ink(c) }} />
          </button>
        ))}
        <input
          type="color"
          title="Custom ink"
          aria-label="Custom ink"
          value={color}
          onChange={(e) => style(e.target.value, width)}
        />
        <select
          aria-label={isText ? 'Font size' : 'Stroke width'}
          value={width}
          onChange={(e) => style(color, Number(e.target.value))}
        >
          {[2, 4, 6].map((n) => (
            <option key={n} value={n}>
              {isText ? fontSize(n) : n} px
            </option>
          ))}
        </select>
        <i />
        {icon('Undo', () => history(), !past.length)}
        {icon('Redo', () => history(true), !future.length)}
        {icon('Delete', remove, !current)}
        <span style={{ flex: 1 }} />
        {!styled && icon('Refresh', () => void refresh(), !ready || loading === 'Rendering…')}
        <button
          disabled={!!loading || busy}
          onClick={async () => {
            if (!svg.current) return
            setBusy(true)
            try {
              const result = await exportPng(
                svg.current,
                state.theme.canvas,
                files,
                styled ? undefined : canvas.current!,
              )
              report(result.saved ? 'PNG saved' : 'Export cancelled')
            } catch {
              report('PNG failed. Check size or file access.')
            } finally {
              setBusy(false)
            }
          }}
        >
          {busy ? 'Saving...' : 'Export PNG'}
        </button>
      </header>
      {styled && ready && (
        <Bar
          target={target}
          styles={styles}
          theme={state.theme}
          choose={(t) => {
            choose(t)
            select(-1)
            setTool('Select')
          }}
          update={(s) => commit(items, items, s)}
        />
      )}
      <main
        onWheel={(e) => {
          if (!editor && !drag.current && !moving.current) scale(zoom * Math.exp(-e.deltaY * 0.001))
        }}
      >
        <div
          style={{
            transformOrigin: 'center',
            transform: `translate(${offset.x}px,${offset.y}px) scale(${zoom})`,
          }}
        >
          {!styled && <canvas ref={canvas} />}
          <svg
            ref={svg}
            tabIndex={0}
            aria-label="Drawing surface"
            viewBox={styled ? bounds : `0 0 1000 ${height}`}
            style={{ cursor: tool === 'Select' ? 'grab' : 'crosshair' }}
            onPointerDown={(e) => {
              if (editor) {
                ;(document.activeElement as HTMLElement)?.blur()
                return
              }
              e.currentTarget.focus({ preventScroll: true })
              start(e)
            }}
            onDoubleClick={() => {
              if (current?.kind === 'Text') openText(current.a, selected)
            }}
            onPointerMove={move}
            onPointerUp={() => finish()}
            onPointerCancel={() => finish(true)}
            onLostPointerCapture={() => finish(true)}
          >
            {styled && (
              <Diagram
                graph={graph}
                styles={styles}
                theme={state.theme}
                target={target}
                active={tool === 'Select'}
              />
            )}
            {/* Keep interiors below all strokes so enclosed lines remain draggable. */}
            {items.map((s, i) =>
              s.kind === 'Text' || s.kind === 'Line' || s.kind === 'Arrow' ? null : (
                <path
                  key={i}
                  d={path(s, unit)}
                  fill="transparent"
                  pointerEvents="fill"
                  data-index={i}
                  style={{ cursor: tool === 'Select' ? 'move' : 'crosshair' }}
                />
              ),
            )}
            {items.map((s, i) =>
              s.kind === 'Text' ? null : (
                <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path
                    d={path(s, unit)}
                    stroke={ink(s.color)}
                    strokeWidth={s.width * unit}
                    pointerEvents="none"
                  />
                  <path
                    d={path(s, unit)}
                    stroke="transparent"
                    strokeWidth={20 * unit}
                    pointerEvents="stroke"
                    data-index={i}
                    style={{ cursor: tool === 'Select' ? 'move' : 'crosshair' }}
                  />
                </g>
              ),
            )}
            {items.map((s, i) =>
              s.kind !== 'Text' || editor?.index === i ? null : (
                <text
                  key={i}
                  data-index={i}
                  x={s.a.x}
                  y={s.a.y}
                  dominantBaseline="central"
                  fontSize={fontSize(s.width) * unit}
                  fontWeight={500}
                  fill={ink(s.color)}
                  stroke="var(--canvas)"
                  strokeWidth={2 * unit}
                  paintOrder="stroke"
                  pointerEvents="bounding-box"
                  style={{
                    whiteSpace: 'pre',
                    cursor: tool === 'Select' ? 'move' : 'crosshair',
                    textDecoration: selected === i ? 'underline' : 'none',
                  }}
                >
                  {s.text}
                </text>
              ),
            )}
            {current &&
              current.kind !== 'Text' &&
              (['a', 'b'] as const).map((k) => (
                <circle
                  key={k}
                  data-index={selected}
                  data-handle={k}
                  cx={current[k].x}
                  cy={current[k].y}
                  r={5 * unit}
                  strokeWidth={2 * unit}
                  stroke={ink(current.color)}
                  fill="var(--background)"
                  style={{ cursor: 'crosshair' }}
                />
              ))}
          </svg>
        </div>
        {editor && (
          <input
            className="label-editor"
            aria-label="Floating text"
            autoFocus
            maxLength={500}
            placeholder="Type a label"
            defaultValue={items[editor.index]?.text ?? ''}
            style={{
              left: editor.left,
              top: editor.top,
              color: ink(color),
              fontSize: fontSize(width),
            }}
            onBlur={(e) => saveText(e.currentTarget.value)}
            onKeyDown={(e) => {
              e.stopPropagation()
              if (e.nativeEvent.isComposing) return
              if (e.key === 'Enter') {
                e.preventDefault()
                e.currentTarget.blur()
                svg.current?.focus({ preventScroll: true })
              }
              if (e.key === 'Escape') {
                e.preventDefault()
                e.currentTarget.value = ''
                e.currentTarget.blur()
                svg.current?.focus({ preventScroll: true })
              }
            }}
          />
        )}
        {loading && <aside>{loading}</aside>}
      </main>
      <footer>
        <button aria-label="Zoom out" onClick={() => scale(zoom / 1.25)}>
          −
        </button>
        <button title="Fit canvas" onClick={fit}>
          {Math.round(zoom * 100)}%
        </button>
        <button aria-label="Zoom in" onClick={() => scale(zoom * 1.25)}>
          +
        </button>
        {editor
          ? 'Enter to save / Esc to cancel'
          : isText
            ? current
              ? 'Drag to move / Double-click to edit'
              : 'Click to place text'
            : styled && tool === 'Select' && !current
              ? 'Click to style. Drag nodes to move. Alt-click through drawings.'
              : tool === 'Select'
                ? current
                  ? 'Drag shape to move / Drag handles to resize'
                  : 'Drag a shape to move / Drag empty space to pan'
                : 'Drag to draw / Esc to select'}
        <span role={status.startsWith('Unsaved') ? 'alert' : 'status'}>
          {status.startsWith('Unsaved') ? status : exportStatus || status}
        </span>
      </footer>
    </section>
  )
}
