import type { ExtensionContext } from '@nesso-how/plugin'

// Replay only the panel's own path and text primitives. No external SVG or image URLs.
export async function exportPng(
  svg: SVGSVGElement,
  background: string,
  files: ExtensionContext['files'],
  snapshot?: HTMLCanvasElement,
) {
  const elements = [...svg.querySelectorAll<SVGGraphicsElement>('path:not([data-ui]),text')].filter(
    (el) =>
      el.getAttribute('stroke') !== 'transparent' && el.getAttribute('fill') !== 'transparent',
  )
  const vb = svg.viewBox.baseVal
  let left = snapshot ? 0 : Infinity,
    top = left,
    right = snapshot ? vb.width : -Infinity,
    bottom = snapshot ? vb.height : -Infinity
  for (const el of elements) {
    const r = el.getBBox()
    left = Math.min(left, r.x)
    right = Math.max(right, r.x + r.width)
    top = Math.min(top, r.y)
    bottom = Math.max(bottom, r.y + r.height)
  }
  const w = right - left + 64,
    h = bottom - top + 64
  const scale = Math.min(3, 8192 / w, 8192 / h, Math.sqrt(16777216 / (w * h)))
  if (!(scale > 0 && Number.isFinite(scale))) throw Error('Empty canvas')
  const out = document.createElement('canvas')
  out.width = Math.ceil(w * scale)
  out.height = Math.ceil(h * scale)
  const ctx = out.getContext('2d')!
  ctx.fillStyle = background
  ctx.fillRect(0, 0, out.width, out.height)
  ctx.scale(scale, scale)
  ctx.translate(32 - left, 32 - top)
  if (snapshot) ctx.drawImage(snapshot, 0, 0, vb.width, vb.height)
  for (const el of elements) {
    const css = getComputedStyle(el)
    ctx.save()
    ctx.fillStyle = css.fill
    ctx.strokeStyle = css.stroke
    ctx.lineWidth = parseFloat(css.strokeWidth)
    ctx.lineCap = css.strokeLinecap as CanvasLineCap
    ctx.lineJoin = css.strokeLinejoin as CanvasLineJoin
    if (css.strokeDasharray !== 'none')
      ctx.setLineDash(css.strokeDasharray.split(',').map((v) => parseFloat(v)))
    if (el instanceof SVGPathElement) {
      const p = new Path2D(el.getAttribute('d')!)
      if (css.fill !== 'none') ctx.fill(p)
      if (css.stroke !== 'none') ctx.stroke(p)
    } else {
      const x = Number(el.getAttribute('x')),
        y = Number(el.getAttribute('y')),
        text = el.textContent ?? ''
      ctx.font = css.fontStyle + ' ' + css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily
      ctx.textAlign = css.textAnchor === 'middle' ? 'center' : 'left'
      ctx.textBaseline = 'middle'
      if (css.stroke !== 'none') ctx.strokeText(text, x, y)
      ctx.fillText(text, x, y)
      if (css.textDecorationLine === 'line-through') {
        const length = ctx.measureText(text).width
        ctx.fillRect(x - length / 2, y, length, 1)
      }
    }
    ctx.restore()
  }
  const base64 = out.toDataURL('image/png').split(',')[1]
  if (!base64 || base64.length > 4 * Math.ceil((16 * 1024 * 1024) / 3))
    throw Error('PNG exceeds file limit')
  return files.save({ name: 'styling.png', mediaType: 'image/png', base64 })
}
