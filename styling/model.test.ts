import test from 'node:test'
import assert from 'node:assert/strict'
import { decode, end, path, kinds } from './src/model.ts'
const a = { x: 10, y: 20 },
  b = { x: 40, y: 5 }
test('ring stays circular in reverse drags', () => {
  assert.deepEqual(end('Ring', a, b), { x: 40, y: -10 })
  assert.deepEqual(end('Ring', b, a), { x: 10, y: 35 })
  assert.deepEqual(end('Ellipse', a, b), b)
})
test('all tools generate paths and survive storage round trips', () => {
  const items = kinds.map((kind) => ({ kind, a, b: end(kind, a, b), color: '#4779db', width: 2 }))
  const paths = items.map((s) => path(s, 1))
  assert.equal(new Set(paths).size, 5)
  for (const p of paths) assert.doesNotMatch(p, /NaN|Infinity/)
  assert.deepEqual(decode(JSON.parse(JSON.stringify({ version: 1, items }))), items)
  assert.throws(() => decode({ version: 2, items }))
  assert.throws(() => decode({ version: 1, items: [{}] }))
})

test('floating text loads alongside existing shapes and rejects invalid labels', () => {
  const label = { kind: 'Text', text: 'Levain', color: '#4779db', width: 2, a, b: a }
  const items = [{ kind: 'Line', a, b, color: '#4779db', width: 2 }, label]
  assert.deepEqual(decode({ version: 1, items }), items)
  assert.throws(() => decode({ version: 1, items: [{ ...label, text: '  ' }] }))
})
