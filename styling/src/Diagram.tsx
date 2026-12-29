import { useMemo } from 'react'
import type { MapGraphSnapshot } from '@nesso-how/plugin'
import {
  changed,
  connection,
  forms,
  locations,
  marker,
  markers,
  outline,
  patterns,
  place,
  routes,
  type Box,
  type Styles,
  type Target,
} from './styles'
type Palette = Readonly<Record<string, string>>
function foreground(fill: string, theme: Palette) {
  if (!/^#[0-9a-f]{6}$/i.test(fill)) return theme.foreground
  const rgb = [1, 3, 5]
    .map((i) => parseInt(fill.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 > 0.179 ? '#111318' : '#ffffff'
}
function wrap(text: string, ctx: CanvasRenderingContext2D) {
  const lines: string[] = []
  let line = ''
  for (const char of text) {
    if (char === '\n' || ctx.measureText(line + char).width > 156) {
      lines.push(line)
      line = ''
    }
    if (char !== '\n') line += char
  }
  lines.push(line)
  return lines
}
export function Diagram({
  graph,
  styles,
  theme,
  target,
  active,
}: {
  graph: MapGraphSnapshot
  styles: Styles
  theme: Palette
  target: Target
  active: boolean
}) {
  const measure = useMemo(() => document.createElement('canvas').getContext('2d')!, [])
  const centers = locations(graph)
  for (const p of styles.positions) centers.set(p.id, p)
  const overrides = new Map(styles.nodes.map((row) => [row.id, row.style]))
  const edges = new Map(styles.edges.map((row) => [row.id, row.style]))
  const labels = new Map(graph.relationTypes.map((t) => [t.id, t.label]))
  const nodes = graph.concepts.map((c) => {
    const style = { ...styles.node, ...overrides.get(c.id) }
    const shape = style.shape ?? 'Rounded'
    measure.font = (c.bold ? 'bold ' : '') + '15px system-ui'
    const lines = wrap(c.label, measure)
    const span = Math.max(44, ...lines.map((s) => measure.measureText(s).width))
    const scale = shape === 'Diamond' ? 1.8 : shape === 'Ellipse' ? 1.29 : 1
    const box: Box = {
      ...centers.get(c.id)!,
      w: (span / 2 + 17) * scale,
      h: (10 * lines.length + 12) * scale,
      shape,
    }
    const fill =
      style.fill ??
      (c.color?.startsWith('#') ? c.color : (theme['preset-' + c.color] ?? theme.background))
    return { box, c, lines, fill, style }
  })
  const lookup = new Map(nodes.map((n) => [n.c.id, n.box]))
  const pairs = new Map<string, string[]>()
  for (const r of graph.relations) {
    const key = JSON.stringify([r.source, r.target].sort())
    const group = pairs.get(key) ?? []
    group.push(r.id)
    pairs.set(key, group)
  }
  return (
    <g style={{ fontFamily: 'system-ui', pointerEvents: active ? 'auto' : 'none' }}>
      {graph.relations.map((r) => {
        const a = lookup.get(r.source),
          b = lookup.get(r.target)
        if (!a || !b) return null
        const group = pairs.get(JSON.stringify([r.source, r.target].sort()))!
        const lane = (group.indexOf(r.id) - (group.length - 1) / 2) * 46
        const s = { ...styles.edge, ...edges.get(r.id) }
        const line = s.line ?? theme.edge,
          weight = s.weight ?? 2
        const { d, end, angle, label } = connection(
          a,
          b,
          s.route,
          group.length > 1 ? lane : s.route === 'Straight' || s.route === 'Orthogonal' ? 0 : r.bend,
          group.length > 1 && r.source > r.target,
        )
        const arrow = marker(end, angle, s.marker, weight)
        const selected = target.type === 'edge' && target.id === r.id
        return (
          <g
            key={r.id}
            data-edge={r.id}
            style={{ cursor: active ? 'pointer' : 'inherit' }}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {selected && (
              <path
                data-ui=""
                d={d}
                stroke={theme.ring}
                opacity=".22"
                strokeWidth={weight + 7}
                fill="none"
              />
            )}
            <path
              d={d}
              fill="none"
              stroke={line}
              strokeWidth={weight}
              strokeDasharray={
                s.pattern === 'Dashed'
                  ? '9 6'
                  : s.pattern === 'Dotted'
                    ? '1 ' + (weight + 4)
                    : undefined
              }
            />
            {arrow && (
              <path
                d={arrow}
                fill={s.marker === 'Open' ? 'none' : line}
                stroke={line}
                strokeWidth={Math.max(1, weight * 0.65)}
              />
            )}
            <path data-ui="" d={d} stroke="transparent" fill="none" strokeWidth={18} />
            <text
              x={label.x}
              y={label.y}
              fontSize={12}
              fontWeight={500}
              fill={theme.foreground}
              textAnchor="middle"
              dominantBaseline="central"
              stroke={theme.canvas}
              strokeWidth={5}
              paintOrder="stroke"
            >
              {labels.get(r.predicate) ?? ''}
            </text>
          </g>
        )
      })}
      {nodes.map(({ box, c, lines, fill, style }) => (
        <g key={c.id} data-node={c.id} style={{ cursor: active ? 'move' : 'inherit' }}>
          {target.type === 'node' && target.id === c.id && (
            <path
              data-ui=""
              d={outline(box)}
              stroke={theme.ring}
              strokeWidth={(style.weight ?? 1) + 8}
              opacity=".23"
            />
          )}
          <path
            d={outline(box)}
            fill={fill}
            stroke={style.border ?? theme['node-border']}
            strokeWidth={style.weight ?? 1}
            strokeLinejoin="round"
          />
          {lines.map((line, i) => (
            <text
              key={i}
              x={box.x}
              y={box.y + (i - (lines.length - 1) / 2) * 20}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={15}
              fontWeight={c.bold ? 700 : 400}
              fontStyle={c.italic ? 'italic' : 'normal'}
              textDecoration={c.strikethrough ? 'line-through' : 'none'}
              fill={
                style.fill || c.color?.startsWith('#') ? foreground(fill, theme) : theme.foreground
              }
            >
              {line}
            </text>
          ))}
        </g>
      ))}
    </g>
  )
}

type BarProps = {
  target: Target
  styles: Styles
  theme: Palette
  choose: (t: Target) => void
  update: (s: Styles) => void
}
export function Bar({ target, styles, theme, choose, update }: BarProps) {
  const node = target.type === 'node'
  const single = target.id !== undefined
  const ns = { ...styles.node, ...styles.nodes.find((r) => r.id === target.id)?.style }
  const es = { ...styles.edge, ...styles.edges.find((r) => r.id === target.id)?.style }
  const change = (key: string, value: string | number) =>
    update(changed(styles, target, { [key]: value }))
  const option = (name: string, key: string, values: readonly string[], value?: string) => (
    <label>
      {name}
      <select
        aria-label={name}
        value={value ?? values[0]}
        onChange={(e) => change(key, e.target.value)}
      >
        {values.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  )
  const picker = (name: string, key: string, value: string) => (
    <label>
      {name}
      <input
        type="color"
        aria-label={name}
        value={value.slice(0, 7)}
        onChange={(e) => change(key, e.target.value)}
      />
    </label>
  )
  return (
    <div className="styling-bar">
      <select
        aria-label="Style scope"
        value={single ? 'single' : target.type}
        onChange={(e) => choose({ type: e.target.value === 'node' ? 'node' : 'edge' })}
      >
        {single && <option value="single">{node ? 'Selected node' : 'Selected link'}</option>}
        <option value="node">All nodes</option>
        <option value="edge">All links</option>
      </select>
      <i />
      {node ? (
        <>
          {option('Shape', 'shape', forms, ns.shape)}
          {picker('Fill', 'fill', ns.fill ?? theme.background)}
          {picker('Border', 'border', ns.border ?? theme['node-border'])}
        </>
      ) : (
        <>
          {option('Path', 'route', routes, es.route)}
          {option('End', 'marker', markers, es.marker)}
          {option('Pattern', 'pattern', patterns, es.pattern)}
          {picker('Color', 'line', es.line ?? theme.edge)}
        </>
      )}
      <label>
        Width
        <select
          aria-label="Width"
          value={node ? (ns.weight ?? 1) : (es.weight ?? 2)}
          onChange={(e) => change('weight', Number(e.target.value))}
        >
          {[1, 2, 3, 4, 6].map((n) => (
            <option key={n} value={n}>
              {n} px
            </option>
          ))}
        </select>
      </label>
      <button
        title={single ? 'Remove this override' : 'Restore defaults, keeping individual overrides'}
        onClick={() => update(changed(styles, target, null))}
      >
        Reset style
      </button>
      {node && single && styles.positions.some((p) => p.id === target.id) && (
        <button onClick={() => update(place(styles, target.id!))}>Reset position</button>
      )}
    </div>
  )
}
