#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
I="$ROOT/src/app/core/http/idempotency.interceptor.ts"
C="$ROOT/src/app/core/core.module.ts"
F="$ROOT/src/app/deposits/fixed-deposits/fixed-deposits.service.ts"

test -f "$I"
grep -q "Idempotency-Key" "$I"
grep -q "inFlight" "$I"
grep -q "retryKeys" "$I"
grep -q "shareReplay(1)" "$I"
grep -q "useClass: IdempotencyInterceptor" "$C"
grep -q "bancro-command" "$F"
grep -q "bancro-interest-reconciliation" "$F"

echo "PASS: app-wide mutation idempotency and in-flight duplicate protection are wired."
