#!/usr/bin/env bash
# DataVerse Academy — bootstrap the PRODUCTION database.
#
# Usage:
#   DATABASE_URL='<postgres connection string>' bash scripts/prod-db-bootstrap.sh
#
# What it does:
#   1. bunx prisma migrate deploy — applies prisma/migrations (creates all
#      tables; idempotent — safe to re-run).
#   2. bun prisma/seed.ts — seeds roles, permissions, demo users and the
#      curriculum. NOTE: the seed WIPES and rebuilds content tables — run it
#      only on a fresh database or when you intentionally want a clean
#      re-seed (learner progress in your production DB is reset).
#
# Recommended target: the Neon pooled connection string for your database
# (Neon console → your project → "Connection string" with the pooled option),
# e.g. postgresql://user:password@ep-xxx-pooler.region.aws.neon.tech/dbname?sslmode=require
set -euo pipefail

if [ -z "${DATABASE_URL:-}" ]; then
  echo "ERROR: set DATABASE_URL to the production Postgres URL first, e.g.:" >&2
  echo "  DATABASE_URL='postgresql://...neon.tech/dbname?sslmode=require' bash $0" >&2
  exit 1
fi

cd "$(dirname "$0")/.."

echo "== prisma migrate deploy =="
bunx prisma migrate deploy

echo "== seed =="
bun prisma/seed.ts

echo "Production database bootstrapped (tables + roles + demo content)."
