#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# Resilient dev server for the DataVerse Academy sandbox (4 GB RAM).
#
# Why this exists: under load (many SPA views compiling on demand) the
# Next.js dev server's heap grows past ~2.3 GB, the kernel OOM-killer
# terminates it, and every request then fails — the web preview shows a
# black central area until the server comes back.
#
# What this wrapper does:
#   1. caps the V8 heap (--max-old-space-size) so GC runs long before the
#      kernel OOM-killer would act;
#   2. cleans up stale next processes (an OOM kill can orphan children)
#      and restarts `next dev` automatically (3 s backoff);
#   3. single instance via lockfile (a second `bun run dev` exits quietly);
#   4. warms the homepage once the server answers, so the first real
#      visitor never waits for the initial compile.
#
# Invoked by `bun run dev` (package.json). Log keeps flowing to dev.log.
# ---------------------------------------------------------------------------
set -u
cd "$(dirname "$0")/.."

# 1.25 GB V8 cap: with Turbopack's native memory on top, peak RSS stays
# ≈ 2.0 GB — below the ~2.25 GB point where the OOM-killer fired, leaving
# room for the proxy + tooling in the 4 GB sandbox.
export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--max-old-space-size=1280"
export NEXT_TELEMETRY_DISABLED=1

port_busy() { ss -ltn 2>/dev/null | grep -q ':3000 '; }
log() {
  local line="[$(date '+%Y-%m-%d %H:%M:%S')][serve] $1"
  echo "$line" >> dev.log
  echo "$line" >&2
}

mkdir -p .next
exec 9> .next/serve.lock
if ! flock -n 9; then
  log "another serve.sh is already running — exiting"
  exit 0
fi

# Kill leftovers from a previous wrapper: the launcher process and the
# actual next-server child (an OOM kill of only one of them orphans the
# other and blocks port 3000).
kill_stale() {
  pkill -f 'next dev -p 3000' 2>/dev/null
  pkill -f 'next-server' 2>/dev/null
  for _ in $(seq 1 10); do
    port_busy || return 0
    sleep 1
  done
  pkill -9 -f 'next dev -p 3000' 2>/dev/null
  pkill -9 -f 'next-server' 2>/dev/null
  for _ in $(seq 1 10); do
    port_busy || return 0
    sleep 1
  done
  log "warning: port 3000 still busy after cleanup"
}

# One-time warmup: as soon as the server answers, compile the homepage and
# the session endpoint so the first human visit is instant.
warmup() {
  (
    for _ in $(seq 1 90); do
      curl -s -m 2 -o /dev/null http://localhost:3000/ && break
      sleep 1
    done
    curl -s -m 60 -o /dev/null http://localhost:3000/
    curl -s -m 30 -o /dev/null http://localhost:3000/api/auth/session
  ) > /dev/null 2>&1 &
}

attempt=0
while true; do
  attempt=$((attempt + 1))
  kill_stale

  # Fresh log each cycle; serve lines survive because tee appends (-a)
  # and every line we write lands after the truncation below.
  : > dev.log
  log "starting next dev (attempt $attempt)"
  warmup
  set -o pipefail
  ./node_modules/.bin/next dev -p 3000 2>&1 | tee -a dev.log
  code=$?
  set +o pipefail
  log "next dev exited with code $code — restarting in 3 s"
  sleep 3
done
