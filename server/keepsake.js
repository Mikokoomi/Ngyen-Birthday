import { createHash } from 'node:crypto'

export const recipient = 'haminhtuan10805@gmail.com'
const maxBody = 2_000_000

export function createKeepsakeHandler({ env = process.env, fetchEmail = fetch } = {}) {
  return async (req, res) => {
    const reply = (status, error) => {
      res.statusCode = status
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      res.end(JSON.stringify(error ? { error } : { ok: true }))
    }
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return reply(405, 'Method not allowed') }
    const expected = env.APP_ORIGIN || `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host}`
    if (!req.headers.origin || req.headers.origin !== expected) return reply(403, 'Không thể gửi từ trang này.')
    if (!req.headers['content-type']?.startsWith('application/json')) return reply(415, 'Invalid content type')
    if (!env.RESEND_API_KEY || !env.MAIL_FROM) return reply(503, 'Chưa cấu hình dịch vụ gửi mail. Điều ước vẫn ở đây, bạn có thể thử lại sau.')
    try {
      let body = req.body
      if (body === undefined) {
        const chunks = []
        let bytes = 0
        for await (const chunk of req) {
          bytes += Buffer.byteLength(chunk)
          if (bytes > maxBody) return reply(413, 'Ảnh quá lớn. Hãy chụp lại nhé.')
          chunks.push(Buffer.from(chunk))
        }
        body = Buffer.concat(chunks).toString('utf8')
      }
      if (typeof body === 'string') {
        if (Buffer.byteLength(body) > maxBody) return reply(413, 'Ảnh quá lớn.')
        body = JSON.parse(body)
      }
      const wish = typeof body?.wish === 'string' ? body.wish.trim() : ''
      const image = typeof body?.image === 'string' ? body.image : ''
      if (!wish || wish.length > 220) return reply(400, 'Điều ước cần từ 1 đến 220 ký tự.')
      if (image.length > 1_500_000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(image)) return reply(400, 'Chưa có ảnh kỷ niệm hợp lệ. Hãy quay lại chụp ảnh nhé.')
      const content = image.slice(image.indexOf(',') + 1)
      const jpeg = Buffer.from(content, 'base64')
      if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8 || jpeg.at(-2) !== 0xff || jpeg.at(-1) !== 0xd9) return reply(400, 'Ảnh không hợp lệ.')
      const key = createHash('sha256').update(wish).update(image).digest('hex')
      const result = await fetchEmail('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `birthday-${key}` },
        body: JSON.stringify({
          from: env.MAIL_FROM, to: [recipient], subject: 'Một điều ước và kỷ niệm cuối — Ngọc Yến',
          text: `Điều ước của Ngọc Yến:\n\n${wish}\n\nẢnh kỷ niệm cuối được đính kèm trong email này.`,
          attachments: [{ filename: 'ky-niem-cuoi.jpg', content }],
        }),
        signal: AbortSignal.timeout(15_000),
      })
      if (!result.ok) return reply(502, 'Chưa gửi được email. Bạn thử lại nhé; ảnh và điều ước chưa bị mất.')
      return reply(200)
    } catch (error) {
      return reply(error instanceof SyntaxError ? 400 : 502, 'Chưa gửi được email. Bạn thử lại nhé.')
    }
  }
}
