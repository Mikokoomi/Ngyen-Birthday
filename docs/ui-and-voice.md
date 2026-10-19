# Strawberry / keepsake UI

The existing birthday flow is retained: memories hold 1.5 seconds after their
entrance, the last star blinks, and the completed constellation holds 2 seconds.
Memory stars now travel upward for 2.2 seconds; the photo entrance starts only
from the star's completion callback. The hint keeps a fixed layout height, and
both transform endpoints use vh, preventing an instant jump or a layout shift.
This explicitly requested travel stays enabled with reduced motion.
New foreground artwork is code-native SVG; no external image service is used.
Mali (Vietnamese handwriting) is self-hosted; its OFL license is in public/fonts.

## Voice timing

- Original recording: `public/audio/letter.m4a` (untouched).
- Playback copy: `public/audio/letter.wav`, mono PCM 24 kHz, about 131 KiB.
  This short clip has a 2.794667-second timeline, shared by media playback and
  offline waveform decoding, avoiding AAC decoder/padding inconsistencies.
- The file is fetched/decoded only when the final letter mounts. In-flight work
  is shared, so StrictMode does not double-decode it. No audio is uploaded.
- Speech energy is measured in 20 ms windows. Silence pauses text progression;
  text follows `audio.currentTime`, including pause, seek and replay.
- This is **not** speech recognition or forced alignment. Text is supplied in
  `src/config/voiceTranscript.js`; silent-window detection can be affected by
  noise/music. Character timing within a phrase is approximate.
- For a longer recording, replace the source and provide timestamped phrases.
  Exact words can optionally be supplied as `{ start, text }` entries in a
  segment's `words` array; seconds are absolute within the recording. Include
  spaces/punctuation in the text. Example:

```js
{ start: 0, end: 4, text: 'Hello, chúc mừng.', words: [
  { start: .65, text: 'Hello,' },
  { start: 1.4, text: ' chúc' },
  { start: 1.8, text: ' mừng.' },
] }
```

These example cues illustrate the format; they are not measured word timings.
For long recordings use compressed audio plus verified phrase/word cues rather
than unnecessarily shipping large PCM files. Very long recordings should use
precomputed cues, avoiding full waveform decoding on a phone.

The letter finishes extracting and the envelope is removed before audible playback starts. Both animation completion signals are required, including with reduced motion. A muted play
inside the opening tap unlocks the media element for mobile browsers. If the
browser still blocks playback, a visible play control remains available. A
failed download shows the transcript and a continue action; unavailable offline
decoding falls back to cue-based timing with a visible notice.

## Local checks

```sh
npm run lint
npm run build
node --test tests/voiceTiming.test.js
node --test tests/mediaDevices.test.js
```

Vite-only visual harness (not in the production build):
`/tests/preview.html?scene=cake` or `scene=letter`, `intro`, `memory`, `stars`,
`birthday`, `audio`. `&motion=full` enables full JS motion in this test harness
only, even when the OS requests reduced motion. Production respects the OS.

The wish folds using its original element and follows one continuous cubic
flight path. Completion comes from the animation, not a timeout that can remove
an on-screen plane. The sky stays opaque until the flight completes, then fades
back to the cake. The explicitly requested paper flight remains enabled with
reduced motion; the final star uses a smaller, slower bob in that mode.

Browser QA targets: 375×667, 390×844, 430×932. Emulation does not replace tests on
physical iPhone Safari / Android Chrome, especially microphone permissions,
audio autoplay, keyboard resizing and low-end frame rates.

## Camera and microphone

Use `scene=camera` / `scene=mic` in the local harness for isolated checks.
Camera startup waits for a decoded frame before enabling the shutter. Deferred
auto-start avoids duplicate StrictMode prompts, and session ownership stops late
streams after retry, unmount or navigation. Camera/mic error messages distinguish
permission denial, missing devices, busy devices, insecure origins and disconnects.
Retry remains available after permission or device changes.

The microphone creates/resumes its AudioContext inside the user tap, disables
noise suppression/echo cancellation/auto gain for breath input, and calibrates
ambient noise for 650 ms. A level meter confirms incoming signal. Detection needs
240 ms of sustained input above an adaptive threshold, rather than a fixed .115
RMS value. The microphone is disconnected after detection or manual fallback.
Audio is analyzed locally; it is neither recorded nor uploaded.

Browser permission is separate from Windows device access. Error handling follows
[getUserMedia documentation](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia);
audio startup follows [AudioContext.resume](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/resume).
