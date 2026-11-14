import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createKeepsakeHandler, recipient } from '../server/keepsake.js'

const image = 'data:image/jpeg;base64,/9j/2Q=='
const env = { RESEND_API_KEY: 'test-server-secret', MAIL_FROM: 'Birthday <test@example.com>', APP_ORIGIN: 'http://127.0.0.1:5173' }
async function request({ body = { wish: 'Mong bình an', image }, headers = {}, method = 'POST', config = env, provider = async () => ({ ok: true }) } = {}) {
  const req = { method, body, headers: { origin: env.APP_ORIGIN, host: '127.0.0.1:5173', 'content-type': 'application/json', ...headers } }
  const res = { headers: {}, setHeader(key, value) { this.headers[key] = value }, end(value) { this.body = JSON.parse(value) } }
  await createKeepsakeHandler({ env: config, fetchEmail: provider })(req, res)
  return res
}

test('sends wish and JPEG only to the fixed recipient, with server-only credentials and stable retry key', async () => {
  const calls = []
  const provider = async (url, options) => { calls.push({ url, ...options }); return { ok: true } }
  assert.equal((await request({ provider })).statusCode, 200)
  assert.equal((await request({ provider })).statusCode, 200)
  const payload = JSON.parse(calls[0].body)
  assert.deepEqual(payload.to, [recipient])
  assert.match(payload.text, /Mong bình an/)
  assert.equal(payload.attachments[0].content, '/9j/2Q==')
  assert.equal(calls[0].headers['Idempotency-Key'], calls[1].headers['Idempotency-Key'])
  assert.equal(calls[0].headers.Authorization, 'Bearer test-server-secret')
})
test('rejects absent configuration, wrong origin, invalid input and unsupported methods without sending', async () => {
  let calls = 0
  const provider = async () => { calls++; return { ok: true } }
  assert.equal((await request({ config: {}, provider })).statusCode, 503)
  assert.equal((await request({ headers: { origin: 'https://other.example' }, provider })).statusCode, 403)
  assert.equal((await request({ body: { wish: 'hi', image: null }, provider })).statusCode, 400)
  assert.equal((await request({ body: { wish: 'a'.repeat(221), image }, provider })).statusCode, 400)
  assert.equal((await request({ body: { wish: 'hi', image: 'data:image/jpeg;base64,YWJj' }, provider })).statusCode, 400)
  assert.equal((await request({ method: 'GET', provider })).statusCode, 405)
  assert.equal(calls, 0)
})
test('provider failures never report success or leak credentials', async () => {
  const res = await request({ provider: async () => ({ ok: false }) })
  assert.equal(res.statusCode, 502)
  assert.equal(res.body.ok, undefined)
  assert.ok(!JSON.stringify(res).includes(env.RESEND_API_KEY))
})
