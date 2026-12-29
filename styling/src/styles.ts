import type { MapGraphSnapshot } from '@nesso-how/plugin'
import type { Point, Shape } from './model.ts'
import { decode } from './model.ts'

export const forms = ['Rounded', 'Rectangle', 'Ellipse', 'Diamond'] as const
export const routes = ['Curved', 'Straight', 'Orthogonal'] as const
export const markers = ['Closed', 'Open', 'Circle', 'None'] as const
export const patterns = ['Solid', 'Dashed', 'Dotted'] as const
export type NodeStyle = {
  shape?: (typeof forms)[number]
  fill?: string
  border?: string
  weight?: number
}
export type EdgeStyle = {
  route?: (typeof routes)[number]
  marker?: (typeof markers)[number]
  pattern?: (typeof patterns)[number]
  line?: string
  weight?: number
}
export type Target = { type: 'node' | 'edge'; id?: string }
export type Styles = {
  node: NodeStyle
  edge: EdgeStyle
  nodes: { id: string; style: NodeStyle }[]
  edges: { id: string; style: EdgeStyle }[]
  positions: { id: string; x: number; y: number }[]
}
export type Frame = { styles: Styles; items: Shape[] }
export function blank(): Styles {
  return { node: {}, edge: {}, nodes: [], edges: [], positions: [] }
}
function validStyle(obj: unknown, node: boolean) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false
  return Object.entries(obj).every(([key, v]) => {
    if (key === 'weight') return [1, 2, 3, 4, 6].includes(v)
    if (node ? ['fill', 'border'].includes(key) : key === 'line')
      return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)
    if (node) return key === 'shape' && forms.includes(v)
    return key === 'route'
      ? routes.includes(v)
      : key === 'marker'
        ? markers.includes(v)
        : key === 'pattern' && patterns.includes(v)
  })
}
export function readFrame(value: unknown): Frame {
  if (value === undefined) return { styles: blank(), items: [] }
  const items = decode(value)
  const s = (value as Frame).styles
  if (
    s &&
    validStyle(s.node, true) &&
    validStyle(s.edge, false) &&
    Array.isArray(s.positions) &&
    s.positions.every(
      (p) => p && typeof p.id === 'string' && Number.isFinite(p.x) && Number.isFinite(p.y),
    ) &&
    (['nodes', 'edges'] as const).every(
      (k) =>
        Array.isArray(s[k]) &&
        s[k].every(
          (row) => row && typeof row.id === 'string' && validStyle(row.style, k === 'nodes'),
        ),
    )
  )
    return { items, styles: s }
  throw Error('Unsupported styling data')
}
export function changed(s: Styles, t: Target, patch: NodeStyle | EdgeStyle | null): Styles {
  const key = t.type === 'node' ? 'nodes' : 'edges'
  const current = t.id === undefined ? s[t.type] : s[key].find((r) => r.id === t.id)?.style
  const style = patch ? { ...current, ...patch } : {}
  if (t.id === undefined) return { ...s, [t.type]: style }
  const rows = s[key].filter((r) => r.id !== t.id)
  return { ...s, [key]: patch ? [...rows, { id: t.id, style }] : rows }
}
export function place(s: Styles, id: string, p?: Point): Styles {
  const positions = s.positions.filter((row) => row.id !== id)
  return { ...s, positions: p ? [...positions, { id, ...p }] : positions }
}
export function locations(graph: MapGraphSnapshot) {
  const columns = Math.max(1, Math.ceil(Math.sqrt(graph.concepts.length * 1.5)))
  return new Map(
    graph.concepts.map((c, i) => [
      c.id,
      c.position ?? { x: (i % columns) * 230, y: Math.floor(i / columns) * 146 },
    ]),
  )
}
export type Box = Point & { w: number; h: number; shape: NonNullable<NodeStyle['shape']> }
export function outline({ x, y, w, h, shape }: Box) {
  const l = x - w,
    r = x + w,
    t = y - h,
    b = y + h
  if (shape === 'Ellipse')
    return `M${l} ${y}a${w} ${h} 0 1 0 ${2 * w} 0a${w} ${h} 0 1 0 ${-2 * w} 0Z`
  if (shape === 'Diamond') return `M${l} ${y}L${x} ${t}L${r} ${y}L${x} ${b}Z`
  const d = shape === 'Rounded' ? 10 : 0
  return `M${l + d} ${t}H${r - d}Q${r} ${t} ${r} ${t + d}V${b - d}Q${r} ${b} ${r - d} ${b}H${l + d}Q${l} ${b} ${l} ${b - d}V${t + d}Q${l} ${t} ${l + d} ${t}Z`
}
export function boundary(n: Box, v: Point) {
  const a = Math.abs(v.x / n.w),
    b = Math.abs(v.y / n.h)
  const ratio =
    n.shape === 'Ellipse' ? Math.hypot(a, b) : n.shape === 'Diamond' ? a + b : Math.max(a, b)
  return { x: n.x + v.x / (ratio || 1), y: n.y + v.y / (ratio || 1) }
}
const xy = (p: Point) => p.x + ' ' + p.y
export function connection(a: Box, b: Box, route: EdgeStyle['route'], lane = 0, reverse = false) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    len = Math.hypot(dx, dy)
  const direction = reverse ? -1 : 1
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  if (!len) {
    const top = a.y - a.h - 40 - Math.abs(lane) - (lane < 0 ? 22 : 0)
    const start = { x: a.x + a.w, y: a.y },
      end = { x: b.x, y: b.y - b.h }
    const right = start.x + 34 + Math.abs(lane)
    return {
      d: `M${xy(start)}H${right}V${top}H${b.x}V${end.y}`,
      end,
      angle: Math.PI / 2,
      label: { x: right, y: top },
    }
  }
  if (route === 'Orthogonal') {
    const horizontal = Math.abs(dx) > Math.abs(dy)
    const v = horizontal ? { x: dx, y: 0 } : { x: 0, y: dy }
    const start = boundary(a, v),
      end = boundary(b, { x: -v.x, y: -v.y })
    const x = (start.x + end.x) / 2 + (horizontal ? lane : 0),
      y = (start.y + end.y) / 2 + (horizontal ? 0 : lane)
    if (lane && (dx === 0 || dy === 0)) {
      const d = horizontal
        ? `M${xy(start)}V${y + lane}H${end.x}V${end.y}`
        : `M${xy(start)}H${x + lane}V${end.y}H${end.x}`
      return {
        d,
        end,
        angle: horizontal ? Math.atan2(-lane, 0) : Math.atan2(0, -lane),
        label: horizontal ? { x, y: y + lane } : { x: x + lane, y },
      }
    }
    const d = horizontal
      ? `M${xy(start)}H${x}V${end.y}H${end.x}`
      : `M${xy(start)}V${y}H${end.x}V${end.y}`
    return { d, end, angle: Math.atan2(v.y, v.x), label: { x, y } }
  }
  if (route === 'Straight' && lane) {
    const fraction = Math.max(-0.78, Math.min(0.78, lane / 65)) * direction
    const port = (box: Box, sign: number) => {
      const v = {
        x: (dx / len) * sign - (dy / len) * fraction,
        y: (dy / len) * sign + (dx / len) * fraction,
      }
      return boundary(box, v)
    }
    const start = port(a, 1),
      end = port(b, -1)
    return {
      d: 'M' + xy(start) + 'L' + xy(end),
      end,
      angle: Math.atan2(end.y - start.y, end.x - start.x),
      label: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
    }
  }
  const bend = route === 'Straight' ? 0 : lane * direction || Math.min(46, len * 0.15)
  const c = { x: mid.x - (dy / len) * bend, y: mid.y + (dx / len) * bend }
  const start = boundary(a, { x: c.x - a.x, y: c.y - a.y }),
    end = boundary(b, { x: c.x - b.x, y: c.y - b.y })
  return {
    d: `M${xy(start)}Q${xy(c)} ${xy(end)}`,
    end,
    angle: Math.atan2(end.y - c.y, end.x - c.x),
    label: {
      x: (start.x + 2 * c.x + end.x) / 4,
      y: (start.y + 2 * c.y + end.y) / 4 + (route === 'Straight' ? lane : 0),
    },
  }
}
export function marker(p: Point, angle: number, kind: EdgeStyle['marker'], width: number) {
  if (kind === 'None') return ''
  const n = 8 + width
  const at = (x: number, y: number) =>
    xy({
      x: p.x - x * Math.cos(angle) - y * Math.sin(angle),
      y: p.y - x * Math.sin(angle) + y * Math.cos(angle),
    })
  if (kind === 'Circle')
    return `M${at(0, 0)}a${n / 2} ${n / 2} ${(angle * 180) / Math.PI} 1 1 ${-n * Math.cos(angle)} ${-n * Math.sin(angle)}a${n / 2} ${n / 2} 0 1 1 ${n * Math.cos(angle)} ${n * Math.sin(angle)}Z`
  return `M${at(n, n * 0.47)}L${xy(p)}L${at(n, -n * 0.47)}${kind === 'Open' ? '' : 'Z'}`
}
