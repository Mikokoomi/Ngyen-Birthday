export function mediaProblem(cause, kind) {
  const label = kind === 'video' ? 'camera' : 'microphone'
  const problems = {
    InsecureContextError: ['insecure', `Hãy mở trang bằng HTTPS hoặc localhost để dùng ${label}.`],
    NotSupportedError: ['unsupported', `Trình duyệt này chưa hỗ trợ ${label}. Hãy mở trang trong trình duyệt hỗ trợ camera/mic.`],
    NotAllowedError: ['denied', `Chưa được phép dùng ${label}. Hãy cho phép trong quyền của trang và quyền riêng tư của thiết bị, rồi thử lại.`],
    SecurityError: ['denied', `Trình duyệt đang chặn ${label}. Hãy kiểm tra quyền của trang rồi thử lại.`],
    NotFoundError: ['not-found', `Không tìm thấy ${label}. Kiểm tra thiết bị đã bật và được hệ điều hành nhận diện, rồi thử lại.`],
    NotReadableError: ['busy', `Không mở được ${label}. Thiết bị có thể đang bị ứng dụng khác giữ hoặc bị hệ điều hành chặn. Đóng ứng dụng đang dùng thiết bị rồi thử lại.`],
    OverconstrainedError: ['error', `${label === 'camera' ? 'Camera' : 'Microphone'} không hỗ trợ cấu hình này. Hãy thử lại với thiết bị mặc định.`],
    AbortError: ['error', `Kết nối ${label} bị gián đoạn. Hãy thử lại.`],
    DeviceEndedError: ['disconnected', `${label === 'camera' ? 'Camera' : 'Microphone'} đã ngắt kết nối. Kết nối lại rồi thử lại.`],
    AudioSuspendedError: ['suspended', 'Microphone đã kết nối nhưng chưa bắt đầu nghe. Chạm Thử lại microphone để tiếp tục.'],
  }
  const [status, message] = problems[cause?.name] ?? ['error', `Chưa mở được ${label}. Hãy thử lại.`]
  return { status, message, code: cause?.name ?? 'UnknownError' }
}

export async function requestMedia(kind, constraints, { secure = globalThis.isSecureContext, devices = globalThis.navigator?.mediaDevices } = {}) {
  if (secure === false) throw new DOMException('Secure origin required', 'InsecureContextError')
  if (!devices?.getUserMedia) throw new DOMException('Media unavailable', 'NotSupportedError')
  try {
    return await devices.getUserMedia({ [kind]: constraints, [kind === 'video' ? 'audio' : 'video']: false })
  } catch (error) {
    // Only relax incompatible constraints, never retry a rejected permission.
    if (error.name !== 'OverconstrainedError') throw error
    // Relax size/exact constraints without dropping the selfie-camera preference.
    // Desktop/legacy cameras may not expose a facing mode; ideal remains optional.
    const facing = kind === 'video' && constraints?.facingMode
    const preferredFacing = typeof facing === 'string' ? facing : facing?.ideal ?? facing?.exact
    const fallback = preferredFacing ? { facingMode: { ideal: preferredFacing } } : true
    return devices.getUserMedia({ [kind]: fallback, [kind === 'video' ? 'audio' : 'video']: false })
  }
}

// A late permission response may arrive after retry, navigation or StrictMode
// cleanup. Such a stream must be stopped instead of replacing the current one.
export function createMediaSession() {
  let revision = 0
  let disposers = []
  const stop = () => {
    revision++
    const pending = disposers
    disposers = []
    for (const dispose of pending.reverse()) dispose()
  }
  return {
    begin() { stop(); return revision },
    isCurrent(id) { return id === revision },
    own(id, dispose) {
      if (id !== revision) { dispose(); return false }
      disposers.push(dispose)
      return true
    },
    stop,
  }
}

export function waitForCameraFrame(video, signal) {
  return new Promise((resolve, reject) => {
    const events = ['loadeddata', 'canplay', 'playing', 'resize']
    let timer
    const cleanup = () => {
      clearTimeout(timer)
      events.forEach(event => video.removeEventListener(event, check))
      signal.removeEventListener('abort', abort)
    }
    const check = () => {
      if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) return
      cleanup(); resolve()
    }
    const abort = () => { cleanup(); reject(new DOMException('Cancelled', 'AbortError')) }
    if (signal.aborted) { abort(); return }
    events.forEach(event => video.addEventListener(event, check))
    signal.addEventListener('abort', abort, { once: true })
    timer = setTimeout(() => { cleanup(); reject(new DOMException('No camera frames', 'NotReadableError')) }, 10000)
    check()
  })
}
