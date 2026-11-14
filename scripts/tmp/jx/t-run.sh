#!/usr/bin/env bash
# t-run.sh — run one scratch file (setup + query) through scratch-expected.ts
set -e
cd /home/z/my-project
FILE="$1"
bun scripts/tmp/scratch-expected.ts "$(cat scripts/tmp/j01-setup.sql; cat "$FILE")"
