export async function sendKeepsake(wish, image) {
  const response = await fetch('/api/keepsake', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ wish, image }), signal: AbortSignal.timeout(20_000),
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok || result.ok !== true) throw new Error(result.error || 'Chưa gửi được email. Bạn thử lại nhé.')
}
