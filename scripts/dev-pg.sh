#!/usr/bin/env bash
# DataVerse Academy — local PostgreSQL lifecycle (development sandbox).
#
# The sandbox recycles processes between sessions while db/pgdata persists,
# so "start" is idempotent: it re-creates the server in seconds when needed.
# Binaries come from the pgserver PyPI package (pip install pgserver) or set
# PG_BIN to any directory containing initdb / pg_ctl / createdb.
#
# Usage: scripts/dev-pg.sh start|stop|status
#
# Dev/test databases (trust auth, loopback only — never use in production):
#   dev : postgresql://dataverse@127.0.0.1:5433/dataverse
#   test: postgresql://dataverse@127.0.0.1:5433/dataverse_test
set -euo pipefail

PG_BIN="${PG_BIN:-/home/z/.venv/lib/python3.12/site-packages/pgserver/pginstall/bin}"
PGDATA="${PGDATA:-$PWD/db/pgdata}"
PGHOST=127.0.0.1
PGPORT=5433
PGUSER=dataverse
LOG="$PGDATA/postgres.log"

ensure() { [ -x "$PG_BIN/$1" ] || { echo "missing $1 in $PG_BIN (pip install pgserver)" >&2; exit 1; }; }

case "${1:-status}" in
  start)
    ensure initdb; ensure pg_ctl; ensure createdb
    if "$PG_BIN/pg_ctl" -D "$PGDATA" status >/dev/null 2>&1; then
      echo "postgres already running on $PGHOST:$PGPORT"
    else
      mkdir -p "$(dirname "$PGDATA")"
      if [ ! -f "$PGDATA/PG_VERSION" ]; then
        "$PG_BIN/initdb" -D "$PGDATA" -U "$PGUSER" --auth=trust --encoding=UTF8 >/dev/null
      fi
      "$PG_BIN/pg_ctl" -D "$PGDATA" -l "$LOG" \
        -o "-h $PGHOST -p $PGPORT -k /tmp" -w start >/dev/null
      echo "postgres started on $PGHOST:$PGPORT (user $PGUSER, trust auth)"
    fi
    for db in dataverse dataverse_test; do
      "$PG_BIN/createdb" -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" "$db" 2>/dev/null \
        || echo "database $db already exists"
    done
    ;;
  stop)
    "$PG_BIN/pg_ctl" -D "$PGDATA" -m fast stop >/dev/null 2>&1 && echo "stopped" || echo "not running"
    ;;
  status)
    if "$PG_BIN/pg_ctl" -D "$PGDATA" status >/dev/null 2>&1; then
      echo "running on $PGHOST:$PGPORT"
    else
      echo "stopped"
    fi
    ;;
  *) echo "usage: $0 start|stop|status" >&2; exit 1 ;;
esac
