#!/bin/bash
# Ensure a daemon is running and export PORT.
# Sources from run.sh: source ../../ensure-daemon.sh
# Kills any stale daemon, starts fresh if needed.
set -euo pipefail

TESTBED="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Find a live daemon
_find_alive_port() {
  for d in /tmp/wso2itest-*/; do
    [ -f "$d/daemon.log" ] || continue
    local p=$(grep 'ready on :' "$d/daemon.log" 2>/dev/null | tail -1 | sed 's/.*ready on ://')
    [ -z "$p" ] && continue
    if curl -sf --max-time 2 "http://127.0.0.1:$p" --data-binary '"ping"' >/dev/null 2>&1; then
      echo "$p"; return 0
    fi
  done
  return 1
}

PORT=$(_find_alive_port || true)

if [ -z "$PORT" ]; then
  echo "Starting fresh daemon..." >&2
  kill $(pgrep -f 'daemon.mjs') 2>/dev/null || true
  sleep 1
  APP_PATH=$(node "$TESTBED/guess-wso2-integrator-path.js")
  node "$TESTBED/daemon.mjs" "$APP_PATH" > /tmp/daemon.log 2>&1 &
  # Wait for SESSION line
  for i in $(seq 1 30); do
    PORT=$(_find_alive_port || true)
    [ -n "$PORT" ] && break
    sleep 1
  done
  [ -z "$PORT" ] && echo "daemon failed to start" >&2 && exit 1
fi

# Wait for IDE welcome screen to load
echo "waiting for IDE..." >&2
for i in $(seq 1 60); do
  if curl -sf --max-time 5 "http://127.0.0.1:$PORT" --data-binary 'await snapshot("Create")' 2>/dev/null | grep -q 'Create'; then
    break
  fi
  sleep 1
done

echo "daemon on :$PORT" >&2
export PORT
