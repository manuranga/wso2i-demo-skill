---
name: wso2i-demo-skill
description: create demo videos for WSO2 integrator
---

# WSO2 Integrator Demo Creation

Your task is to create video tutorials to sell WSO2 Integrator.
1. Figure out how to implement the scenario using the Playwright Daemon
2. Write the transcript, play the transcript in local mode, play in gemini mode, record the transcript

## Run Playwright Daemon

`node scripts/daemon.mjs $(node scripts/guess-wso2-integrator-path.js)` — returns `SESSION:{port, ...}`.

## Controlling the UI

```bash
curl -s --max-time 60 -X POST http://127.0.0.1:<PORT> --data-binary @- <<'EOF'
// JS here — return value is JSON-stringified, undefined → "ok", errors → stacktrace
EOF
```
### Multi-step scripts
First try to do the scenario manually in using bash tool. Once you have good overall idea start creating part files.
Split scenario into `01_xxx.part.js`, `02_xxx.part.js`, etc. Run with a single curl:
```bash
cat *.part.js | curl -sf --max-time 600 -X POST http://127.0.0.1:$PORT --data-binary @-
```
This lets you edit one part without retyping everything. To re-run from part 3: `cat 0{3,4,5}*.part.js | curl ...` (only works if the UI state matches part 3's expectations).

see examples/image-to-s3/steps

## Critical rules

- **Mimic a real customer** — Think like a real user, goal is not just get it done somehow. If a real is not capable of completing the scenario you shouldn't either.


See [TRANSCRIPT.md](TRANSCRIPT.md) **after** you competed all the part files and ran them end-to-end couple of time to verify.
