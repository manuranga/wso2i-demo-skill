#!/bin/bash
# Usage:
#   bash run.sh examples/image-to-s3
#   bash run.sh examples/image-to-s3 03
#   bash run.sh examples/image-to-s3 03 05
set -euo pipefail

SCENARIO="${1:?usage: run.sh <scenario-dir> [from] [to]}"
[ -d "$SCENARIO/steps" ] || { echo "no steps/ in $SCENARIO"; exit 1; }
SCENARIO="$(cd "$SCENARIO" && pwd)"

cd "$(dirname "$0")"

source ensure-daemon.sh

FROM=${2:-01}; TO=${3:-99}
FILES=$(ls "$SCENARIO"/steps/*.part.js 2>/dev/null | while read -r p; do
  n=$(basename "$p" | grep -o '^[0-9]*')
  [ "$n" -ge "$FROM" ] 2>/dev/null && [ "$n" -le "$TO" ] 2>/dev/null && echo "$p"
done)
[ -z "$FILES" ] && echo "no matching steps" && exit 1

echo "=== PORT=$PORT  steps: $(echo $FILES | tr '\n' ' ') ==="
cat $FILES | curl -sf --max-time 600 -X POST http://127.0.0.1:$PORT --data-binary @-
RC=$?; [ $RC -ne 0 ] && echo "FAILED (curl rc=$RC)"; exit $RC
