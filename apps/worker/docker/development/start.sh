#!/usr/bin/env bash

set -euo pipefail

pnpm --filter @repo/prisma dev &
prisma_pid=$!

pnpm --filter @repo/queue-config dev &
queue_config_pid=$!

pnpm --filter @repo/mail-templates dev &
mail_templates_pid=$!

pnpm --filter worker dev &
worker_pid=$!

cleanup() {
  kill \
    "$prisma_pid" \
    "$queue_config_pid" \
    "$mail_templates_pid" \
    "$worker_pid" \
    2>/dev/null || true
}

trap cleanup INT TERM EXIT

wait -n \
  "$prisma_pid" \
  "$queue_config_pid" \
  "$mail_templates_pid" \
  "$worker_pid"
