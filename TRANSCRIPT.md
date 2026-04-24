# Creating Transcripts from Steps

Transcripts convert test steps into narrated tutorials. They use the same daemon and helpers — no separate daemon needed.
**MUST NOT** create the transcript until you thoroughly test the steps.

## How it works

Three extra functions are available in the VM context:

- **`say(text)`** — Synthesizes speech via Gemini TTS and starts playback. Synthesis is cached by text hash in `~/.wso2i-tts-cache/` so reruns are instant.
- **`waitForSay()`** — Returns a promise that resolves when playback finishes.
- **`stopSay()`** — Kills any in-progress playback. Use in error handlers.

Pattern: `say()` starts narration, automation runs *while audio plays*, `waitForSay()` blocks until the narration ends before the next segment. You may use tags such as `[excited]` `[jokingly]` in text.

## Converting steps to a transcript


**Inline the helpers** rather than calling them as black boxes. This lets you add narration between individual UI actions (e.g. between clicking "Create" and filling a form). A single `createProjectAndIntegration` call is fine for tests but too coarse for a tutorial — the viewer sees nothing happen for 10 seconds.

Wrap each logical chunk in a say/wait pair:
```js
say("I'll name the integration ImageUploader and the project S3Upload.")
await guestFill(guestFrame.getByRole('textbox', {name: /Integration Name/i}), 'ImageUploader')
await guestFill(guestFrame.getByRole('textbox', {name: /Project Name/i}), 'S3Upload')
await waitForSay()
```

Guidelines:
- **Meaningful names** — use descriptive names like `ImageUploader`, `S3Upload`, `s3Client`. Timestamp-suffixed names (`ImgS3${Date.now()}`) are fine for tests but wrong for tutorials.
- **Error cleanup** — wrap the whole transcript in `try { ... } catch (e) { stopSay(); throw e }` so audio stops on failure.
- **Window reloads** — VS Code reloads when opening a new workspace (e.g. after creating a project). Add `await ensureWindow()` and `await waitForGuest()` after actions that trigger reloads.

## Running

`play-transcript.sh` is self-contained — it kills any old daemon, starts a fresh one, runs the transcript, and cleans up on exit:
```bash
# With Gemini TTS
GEMINI_API_KEY="..." bash scripts/play-transcript.sh gemini examples/image-to-s3/transcript.js
# With macOS local say
bash scripts/play-transcript.sh local examples/image-to-s3/transcript.js
```

## Requirements

- `GEMINI_API_KEY` — for Gemini TTS (`gemini-2.5-pro-preview-tts`)
- `ffmpeg` — converts raw PCM to WAV
- `afplay` — macOS audio playback (swap for `aplay`/`ffplay` on Linux)

## Caching

TTS results are cached as `.wav` files in `~/.wso2i-tts-cache/`, keyed by a hash of the text. Delete the cache dir to force re-synthesis.

## Example

See `examples/image-to-s3/transcript.js`.
```bash
GEMINI_API_KEY="..." bash scripts/play-transcript.sh gemini examples/image-to-s3/transcript.js
```
