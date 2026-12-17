import assert from 'node:assert/strict'
import test from 'node:test'
import { SECRET_CONTENT, SECRET_IDS, SECRET_UNLOCK_TARGET, validDiscoveries } from '../src/data/secretContent.js'

test('saved progress covers all seven secrets and unlocks Blueprint on the fifth distinct find', () => {
  const ids = [
    'corridor_coffee', 'corridor_frame', 'corridor_404', 'studio_terminal',
    'about_avatar', 'about_airplane', 'about_iot',
  ]
  assert.deepEqual(new Set(Object.values(SECRET_IDS)), new Set(ids))
  for (const id of ids) assert.equal(SECRET_CONTENT[id].id, id)
  const firstFour = ids.slice(0, 4)
  const repeated = [...firstFour, firstFour[0], 'unknown']
  assert.equal(validDiscoveries(repeated).length, SECRET_UNLOCK_TARGET - 1)
  assert.equal(validDiscoveries([...repeated, ids[4]]).length, SECRET_UNLOCK_TARGET)
  assert.deepEqual(validDiscoveries(JSON.parse(JSON.stringify(ids))), ids)
})
