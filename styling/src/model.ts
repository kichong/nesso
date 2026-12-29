export const kinds = ['Ring', 'Ellipse', 'Rectangle', 'Line', 'Arrow'] as const
export type Kind = (typeof kinds)[number]
export type Point = { x: number; y: number }
export type Shape = {
  a: Point
  b: Point
  kind: Kind | 'Text'
  text?: string
  color: string
  width: number
}
export function end(kind: Kind | 'Text', a: Point, b: Point) {
  if (kind !== 'Ring') return b
  const d = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))
  return { x: a.x + (b.x < a.x ? -d : d), y: a.y + (b.y < a.y ? -d : d) }
}
export function path({ a, b, kind }: Shape, unit: number) {
  const x = Math.min(a.x, b.x),
    y = Math.min(a.y, b.y),
    w = Math.abs(b.x - a.x),
    h = Math.abs(b.y - a.y)
  if (kind === 'Rectangle') {
    const r = Math.min(10 * unit, w / 2, h / 2)
    return `M${x + r} ${y} H${x + w - r} q${r} 0 ${r} ${r} V${y + h - r} q0 ${r} ${-r} ${r} H${x + r} q${-r} 0 ${-r} ${-r} V${y + r} q0 ${-r} ${r} ${-r}Z`
  }
  if (kind === 'Ring' || kind === 'Ellipse')
    return `M${x} ${y + h / 2}a${w / 2} ${h / 2} 0 1 0 ${w} 0a${w / 2} ${h / 2} 0 1 0 ${-w} 0Z`
  const line = `M${a.x} ${a.y}L${b.x} ${b.y}`
  if (kind === 'Line') return line
  const angle = Math.atan2(b.y - a.y, b.x - a.x),
    size = Math.min(14 * unit, Math.hypot(w, h) * 0.45)
  return (
    line +
    [-0.52, 0.52]
      .map((t) => `M${b.x} ${b.y}l${-size * Math.cos(angle + t)} ${-size * Math.sin(angle + t)}`)
      .join('')
  )
}
function point(p: unknown): p is Point {
  return (
    !!p &&
    typeof p === 'object' &&
    'x' in p &&
    'y' in p &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.y)
  )
}
export function valid(s: Shape) {
  return (
    s &&
    (s.kind === 'Text'
      ? typeof s.text === 'string' && !!s.text.trim() && s.text.length <= 500
      : kinds.includes(s.kind)) &&
    point(s.a) &&
    point(s.b) &&
    [2, 4, 6].includes(s.width) &&
    /^#[a-f0-9]{6}$/i.test(s.color)
  )
}
export function decode(value: unknown): Shape[] {
  if (value === undefined) return []
  if (
    value &&
    typeof value === 'object' &&
    'version' in value &&
    value.version === 1 &&
    'items' in value &&
    Array.isArray(value.items) &&
    value.items.every(valid)
  )
    return value.items
  throw new Error('Unsupported Shapes data')
}
