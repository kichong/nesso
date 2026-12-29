import test from 'node:test'
import assert from 'node:assert/strict'
import {
  blank,
  changed,
  place,
  readFrame,
  forms,
  outline,
  connection,
  marker,
  markers,
  routes,
  boundary,
  locations,
  type Box,
} from './src/styles.ts'
test('map defaults and per-item overrides reset independently', () => {
  const global = changed(blank(), { type: 'node' }, { shape: 'Ellipse', weight: 2 })
  const node = { type: 'node' as const, id: 'urn:example' }
  const individual = changed(global, node, { shape: 'Diamond' })
  const link = changed(
    individual,
    { type: 'edge', id: node.id },
    { pattern: 'Dashed', marker: 'Open' },
  )
  const moved = place(link, node.id, { x: -8, y: 4 })
  assert.deepEqual(moved.node, { shape: 'Ellipse', weight: 2 })
  assert.deepEqual(moved.nodes[0].style, { shape: 'Diamond' })
  assert.equal(moved.edges[0].style.marker, 'Open')
  assert.deepEqual(place(moved, node.id), link)
  assert.deepEqual(changed(individual, node, null), global)
  assert.deepEqual(changed(individual, { type: 'node' }, null).nodes, individual.nodes)
  const frame = { styles: moved, items: [] }
  assert.deepEqual(readFrame(JSON.parse(JSON.stringify({ ...frame, version: 1 }))), frame)
  for (const bad of [
    { shape: 'unknown' },
    { route: 'Straight' },
    { fill: 'url(external)' },
    { weight: -1 },
  ]) {
    assert.throws(() => readFrame({ version: 1, items: [], styles: { ...moved, node: bad } }))
  }
})
test('paths intersect the selected node boundary and have finite markers', () => {
  for (const shape of forms) {
    const a: Box = { x: 0, y: 0, w: 60, h: 25, shape }
    const b = { ...a, x: 320, y: -90 }
    assert.deepEqual(boundary(a, { x: 5, y: 0 }), { x: 60, y: 0 })
    assert.doesNotMatch(outline(a), /NaN|Infinity/)
    for (const route of routes) {
      for (const target of [a, b, { ...b, y: 0 }]) {
        const path = connection(a, target, route)
        assert.doesNotMatch(path.d, /NaN|Infinity/)
        for (const kind of markers) {
          const tip = marker(path.end, path.angle, kind, 3)
          assert.equal(tip === '', kind === 'None')
          assert.doesNotMatch(tip, /NaN|Infinity/)
        }
      }
      assert.notEqual(connection(a, b, route, -23).d, connection(a, b, route, 23).d)
    }
  }
})
test('saved positions take precedence over fallback grid', () => {
  const centers = locations({
    concepts: [
      { id: 'a', label: 'A', position: { x: -23, y: 0 } },
      { id: 'b', label: 'B' },
    ],
    relations: [],
    relationTypes: [],
  })
  assert.deepEqual(centers.get('a'), { x: -23, y: 0 })
  assert.deepEqual(centers.get('b'), { x: 230, y: 0 })
})
