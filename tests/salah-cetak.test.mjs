import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceStory, CAT_POSES, catFrame, greetingZ, newStory, START_DISTANCE } from '../src/components/canvas/corridor/salah-cetak/story.js'

test('the full greeting meets the camera on each loop in both directions', () => {
  for (const segment of [0, 1, 2, 1, 0, -1, -2, 7]) {
    const entry = 11 - 80 * segment
    const z = greetingZ(entry, 80)
    assert.equal(entry - z, START_DISTANCE)
    // Keep the same world position for the whole approach and pass.
    for (const distance of [20, 12, 4, 0, -5]) assert.equal(greetingZ(z + distance, 80), z)
  }
})

test('reversing a loop waits for the camera to back up before replaying the entire greeting', () => {
  const story = newStory({ fromBehind: true })
  for (const distance of [0.25, 1, 1.5, 2.1, 3, 4.1, 5, 5.4]) {
    advanceStory(story, distance, 1 / 60, { autoplay: true })
    assert.equal(story.frame, 0)
  }
  const frames = new Set()
  for (let i = 0; i < 240; i++) {
    advanceStory(story, START_DISTANCE, 1 / 60, { autoplay: true })
    frames.add(story.frame)
  }
  assert.equal(frames.size, 8)
})

test('a room visit out of sight does not finish the upcoming loop', () => {
  const story = newStory()
  advanceStory(story, 28.5, 1, { paused: true, skip: true })
  assert.equal(story.frame, 0)
  advanceStory(story, 4, 0.1)
  assert.ok(story.jump > 0 && story.jump < 1)
})

test('Danis looks up, adjusts his glasses, waves twice and rests on the last full-body drawing', () => {
  for (const fps of [30, 60, 120]) {
    const scene = newStory()
    assert.equal(scene.frame, 0)
    advanceStory(scene, START_DISTANCE - 0.4, 1)
    assert.equal(scene.frame, 1)
    advanceStory(scene, START_DISTANCE, 1)
    assert.equal(scene.frame, 0)

    const poses = []
    for (let i = 0; i < fps * 2; i++) {
      advanceStory(scene, 4, 1 / fps)
      if (scene.frame !== poses.at(-1)) poses.push(scene.frame)
    }
    assert.deepEqual(poses, [2, 3, 4, 5, 6, 5, 6, 5, 7])
    advanceStory(scene, START_DISTANCE, 1)
    assert.equal(scene.frame, 7)
  }
})

test('paper follows the approach and reverses before takeoff, even on a slow device', () => {
  const scene = newStory()
  advanceStory(scene, START_DISTANCE, 1)
  assert.equal(scene.fold, 0)
  advanceStory(scene, START_DISTANCE - 0.55, 0.04)
  const partial = scene.fold
  assert.ok(partial > 0 && partial < 1)
  advanceStory(scene, START_DISTANCE - 0.55, 4)
  assert.equal(scene.fold, partial)
  advanceStory(scene, START_DISTANCE + 2, 1)
  assert.equal(scene.fold, 0)
  assert.equal(scene.jump, 0)
})

test('opening and cancelling the map preserves the jump. Returning after travel never prints twice', () => {
  const scene = newStory()
  advanceStory(scene, 4, 0.08)
  assert.equal(scene.fold, 1)
  assert.ok(scene.jump > 0 && scene.jump < 1)
  const paused = { ...scene }
  advanceStory(scene, 4, 10, { paused: true })
  assert.deepEqual(scene, paused)
  advanceStory(scene, START_DISTANCE, 0.1)
  assert.ok(scene.jump > paused.jump)
  advanceStory(scene, START_DISTANCE, 0.01, { paused: true, skip: true })
  advanceStory(scene, 88, 1)
  assert.equal(scene.fold, 1)
  assert.equal(scene.jump, 1)
  assert.equal(newStory().jump, 0)
})

test('the cat lands once, then backsteps only after a deliberate retreat', () => {
  const scene = newStory()
  for (let i = 0; i < 60; i++) advanceStory(scene, 3.9, 1 / 60)
  assert.equal(scene.jump, 1)
  advanceStory(scene, 3.91, 0.2)
  assert.equal(scene.step, 0)
  advanceStory(scene, 4.3, 0.12)
  assert.ok(scene.step > 0 && scene.step < 1)
  advanceStory(scene, START_DISTANCE, 1)
  assert.equal(scene.step, 1)
  advanceStory(scene, -80, 0.1)
  advanceStory(scene, START_DISTANCE, 1)
  assert.equal(scene.step, 1)
  assert.equal(scene.fold, 1)
})

test('a fast pass, a direct room jump or reduced motion immediately settles the greeting', () => {
  for (const [distance, options] of [[-75, {}], [5.5, { skip: true }], [4, { still: true }]]) {
    const scene = newStory()
    advanceStory(scene, 4, 0.05)
    advanceStory(scene, distance, 0.01, options)
    assert.equal(scene.fold, 1)
    assert.equal(scene.jump, 1)
    assert.equal(scene.frame, 7)
    const settled = { ...scene }
    advanceStory(scene, START_DISTANCE, 0.5, { still: true })
    assert.deepEqual(scene, settled)
  }
})

test('passing a landed cat does not spend its backstep until the visitor returns into view', () => {
  const scene = newStory()
  for (let d = START_DISTANCE; d > -2; d -= 0.015) advanceStory(scene, d, 1 / 60)
  assert.equal(scene.jump, 1)
  assert.equal(scene.step, 0)
  advanceStory(scene, -0.5, 0.5)
  assert.equal(scene.step, 0)
  advanceStory(scene, 3.8, 0.1)
  assert.ok(scene.step > 0 && scene.step < 1)
})

test('the cat folds in either direction, jumps, lands and looks back in complete poses', () => {
  const folds = [0, 0.25, 0.60, 0.94, 0.6, 0.25, 0]
  assert.deepEqual(folds.map(fold => catFrame({ fold, jump: 0, step: 0 })), [0, 1, 2, 3, 2, 1, 0])
  assert.deepEqual([0.4, 0.8, 0.9, 1].map(jump => catFrame({ fold: 1, jump, step: 0 })), [4, 5, 5, 6])
  assert.equal(catFrame({ fold: 1, jump: 1, step: 0.5 }), 7)
  for (const options of [{ skip: true }, { still: true }]) {
    const scene = newStory()
    advanceStory(scene, 4.1, 0.04, options)
    assert.equal(catFrame(scene), 7)
  }
})

test('the receipt joins the tail only during the four folding poses', () => {
  assert.equal(CAT_POSES.length, 8)
  for (const [fold, frame] of [[0, 0], [0.18, 1], [0.48, 2], [0.86, 3]]) {
    assert.equal(catFrame({ fold, jump: 0, step: 0 }), frame)
    const [x, y] = CAT_POSES[frame].tail
    assert.ok(x < 0 && y > 0)
  }
  assert.ok(CAT_POSES.slice(4).every(pose => !pose.tail))
})

test('entering plays every pose without scrolling, then waves again without reprinting', () => {
  for (const fps of [15, 60, 120]) {
    const scene = newStory()
    const frames = new Set()
    const cat = new Set()
    for (let i = 0; i < 10 * fps; i++) {
      advanceStory(scene, START_DISTANCE, 1 / fps, { autoplay: true })
      frames.add(scene.frame)
      cat.add(catFrame(scene))
      if (i > 3 * fps) assert.equal(scene.jump, 1)
    }
    assert.equal(frames.size, 8)
    assert.equal(cat.size, 8)
    assert.equal(scene.step, 0)
    const idle = new Set()
    for (let i = 0; i < 6 * fps; i++) {
      advanceStory(scene, START_DISTANCE, 1 / fps, { autoplay: true })
      idle.add(scene.frame)
      assert.ok(catFrame(scene) >= 6)
    }
    assert.ok(idle.size >= 3)
  }
})

test('an open map pauses automatic folding, backing up retracts paper and still mode settles', () => {
  const scene = newStory()
  const tick = (distance, options) => advanceStory(scene, distance, 1 / 30, { autoplay: true, ...options })
  for (let i = 0; i < 26; i++) tick(START_DISTANCE)
  assert.ok(scene.fold > 0 && scene.fold < 1)
  const pose = { ...scene }
  for (let i = 0; i < 300; i++) tick(START_DISTANCE, { paused: true })
  assert.deepEqual({ ...scene }, pose)
  tick(4.68)
  tick(5.4)
  assert.ok(scene.fold < pose.fold)
  for (let i = 0; i < 210; i++) tick(5.4, { still: true })
  assert.equal(scene.frame, 7)
  assert.equal(catFrame(scene), 7)
})

test('the cat keeps looking around when the visitor returns from a room', () => {
  const scene = newStory()
  advanceStory(scene, 0, 1, { skip: true })
  const frames = new Set()
  for (let i = 0; i < 6 * 30; i++) {
    advanceStory(scene, START_DISTANCE, 1 / 30, { autoplay: true })
    frames.add(catFrame(scene))
  }
  assert.deepEqual([...frames].sort(), [6, 7])
})

test('each room shows four whole cat poses without scrolling, or one with reduced motion', async () => {
  const { roomCatFrame } = await import('../src/components/canvas/art/roomCatFrame.js')
  for (const room of ['gallery', 'studio', 'about', 'contact']) {
    const poses = new Set()
    for (let i = 0; i < 90; i++) {
      const seconds = i / 30
      const frame = roomCatFrame(room, seconds, false)
      assert.equal(roomCatFrame(room, seconds, true), 0)
      poses.add(frame)
    }
    assert.deepEqual([...poses], [0, 1, 2, 3])
    assert.equal(roomCatFrame(room, 3, false), 0)
  }
})
