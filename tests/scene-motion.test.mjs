import assert from 'node:assert/strict'
import test from 'node:test'
import { getSceneMotion, flightRoll, studioCloudLift } from '../src/utils/sceneMotion.js'

test('decorative motion follows tier and user preference', () => {
  assert.deepEqual(getSceneMotion('HIGH', false), { leaves: 6, bird: true, animate: true, symbols: 60 })
  assert.deepEqual(getSceneMotion('MEDIUM', false), { leaves: 3, bird: false, animate: true, symbols: 30 })
  const still = { leaves: 0, bird: false, animate: false, symbols: 0 }
  for (const tier of ['HIGH', 'MEDIUM', 'LOW', 'UNKNOWN']) {
    assert.deepEqual(getSceneMotion(tier, true), still)
  }
  assert.deepEqual(getSceneMotion('LOW', false), { ...still, symbols: 12 })
  assert.deepEqual(getSceneMotion('UNKNOWN', false), still)
})

test('the plane rocks at rest and banks into both turns without rolling too far', () => {
  const idle = Array.from({ length: 120 }, (_, i) => flightRoll(i / 30, 0, false))
  assert.ok(Math.min(...idle) < -0.055 && Math.max(...idle) > 0.055)
  for (let i = 0; i < 120; i++) {
    const t = i / 30
    assert.ok(flightRoll(t, 0.085, false) < -0.14)
    assert.ok(flightRoll(t, -0.085, false) > 0.14)
    assert.ok(Math.abs(flightRoll(t, 0.085, false)) < 0.21)
    assert.equal(flightRoll(t, 0.085, true), 0)
  }
})

test('each Studio cloud rises and falls independently within three seconds', () => {
  const samples = robot => Array.from({ length: 90 }, (_, i) => studioCloudLift(i / 30, robot, false))
  const keys = samples(false)
  const bot = samples(true)
  for (const heights of [keys, bot]) {
    assert.ok(Math.max(...heights) > 0.12 && Math.min(...heights) < -0.12)
    assert.ok(heights.every(y => Math.abs(y) <= 0.16))
  }
  assert.ok(keys.some((y, i) => y > 0.1 && bot[i] < -0.1))
  assert.equal(studioCloudLift(0.6, false, true), 0)
  assert.equal(studioCloudLift(0.6, true, true), 0)
})
