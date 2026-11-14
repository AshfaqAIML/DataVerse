#!/usr/bin/env bash
cd /home/z/my-project
bun scripts/tmp/scratch-expected.ts "$(cat scripts/tmp/j01-full-setup.sql; cat "$1")"
