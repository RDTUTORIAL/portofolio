import test from 'node:test'
import assert from 'node:assert/strict'
import { catalog, featured, initialDemo, demoReducer } from '../src/badung/projects.js'
import { services } from '../build/content.js'

test('every miniature refers to an existing work and its service, including the private dashboard', () => {
  assert.equal(new Set(catalog.map((project) => project.id)).size, 21)
  assert.deepEqual(
    featured.map((project) => project.id),
    ['iragacoffe', 'eastlandbalitour', 'mahaputra'],
  )
  for (const project of featured) {
    assert.ok(catalog.includes(project))
    assert.ok(services.some((service) => service.example === project.id))
  }
  assert.equal(featured[2].url, '#')
  assert.ok(!services.some((service) => /corridor/.test(service.description)))
})

test('double tapping cannot skip a result or award more than one stamp', () => {
  const result = demoReducer(initialDemo, 'activate')
  assert.equal(result.step, 1)
  assert.deepEqual(demoReducer(result, 'activate'), result)
  const system = demoReducer(result, 'explain')
  assert.equal(system.step, 2)
  assert.deepEqual(demoReducer(system, 'activate'), system)
  assert.deepEqual(demoReducer(system, 'reset'), initialDemo)
})

test('moving between models resets the demo, wraps around and preserves the selection on reset', () => {
  const next = demoReducer(demoReducer(initialDemo, 'activate'), 'next')
  assert.deepEqual(next, { index: 1, step: 0 })
  assert.deepEqual(demoReducer(demoReducer(next, 'explain'), 'reset'), next)
  assert.equal(demoReducer(initialDemo, 'previous').index, 2)
  assert.deepEqual(demoReducer(demoReducer(next, 'next'), 'next'), initialDemo)
  assert.deepEqual(demoReducer(next, 'mahaputra'), { index: 2, step: 0 })
  assert.equal(demoReducer(next, 'missing'), next)
})

test('the counter has finite geometry and movable parts, independent of WebGL or a texture download', async () => {
  const { coffee } = await import('../src/badung/coffee.js')
  const model = coffee()
  let draws = 0
  model.root.traverse((child) => {
    if (child.isMesh) {
      child.geometry.computeBoundingSphere()
      assert.ok(Number.isFinite(child.geometry.boundingSphere.radius))
      draws++
    }
  })
  assert.ok(draws > 1 && draws <= 16)
  model.animate(0, 0)
  const start = model.panel.parent.position.z
  model.animate(1, 1)
  assert.ok(model.panel.parent.position.z > start)
  model.animate(0, 0)
  assert.equal(model.panel.parent.position.z, start)
})

test('the trip and warehouse are independent moving models with seven discoveries across the set', async () => {
  const { coffee } = await import('../src/badung/coffee.js')
  const { tour } = await import('../src/badung/tour.js')
  const { warehouse } = await import('../src/badung/warehouse.js')
  const { Vector3 } = await import('three')
  const models = [coffee(), tour(), warehouse()]
  assert.equal(models.flatMap((model) => model.secrets).length, 7)
  for (const model of models.slice(1)) {
    model.animate(0, 0)
    const start = model.target.getWorldPosition(new Vector3())
    model.animate(1, 0)
    assert.ok(start.distanceTo(model.target.getWorldPosition(new Vector3())) > 1)
    model.animate(0, 0)
    assert.ok(start.distanceTo(model.target.getWorldPosition(new Vector3())) < 0.0001)
  }
})

test('only known and distinct findings count when loading old saved progress', async () => {
  const { validDiscoveries } = await import('../src/data/secretContent.js')
  for (const value of [null, 'wrong', {}, 27]) assert.deepEqual(validDiscoveries(value), [])
  assert.deepEqual(
    validDiscoveries(['missing', 'corridor_coffee', 'constructor', 'corridor_coffee', 'about_iot']),
    ['corridor_coffee', 'about_iot'],
  )
})
