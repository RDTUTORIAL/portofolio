import test from 'node:test'
import assert from 'node:assert/strict'
import { validateMessage, sendMessage } from '../src/components/canvas/rooms/Contact/submit.js'

const fields = { email: 'example@example.invalid', subject: 'Preview', message: 'Synthetic test' }

test('contact validation rejects empty, invalid and overlong values', () => {
  assert.deepEqual(validateMessage(fields), {})
  for (const field of Object.keys(fields)) {
    for (const value of ['  ', 'x'.repeat(field === 'message' ? 301 : 51)]) {
      assert.ok(validateMessage({ ...fields, [field]: value })[field])
    }
  }
  assert.ok(validateMessage({ ...fields, email: 'abc@' }).email)
})

test('only an explicit confirmation with a successful HTTP status counts', async t => {
  const send = t.mock.method(globalThis, 'fetch')
  for (const [status, body] of [[502, '{"success":true}'], [200, '{"success":false}'],
    [200, '{"success":"true"}'], [200, 'not json'], [200, 'null']]) {
    send.mock.mockImplementation(async () => new Response(body, { status }))
    await assert.rejects(sendMessage(fields, new AbortController().signal))
  }
  send.mock.mockImplementation(async () => { throw new TypeError('Offline') })
  await assert.rejects(sendMessage(fields, new AbortController().signal))
  send.mock.mockImplementation(async () => Response.json({ success: true }))
  await sendMessage(fields, new AbortController().signal)
  assert.equal(send.mock.callCount(), 7)
})
