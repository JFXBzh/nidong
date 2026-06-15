#!/usr/bin/env bash
# 带重试的 git push（SSH 不稳定时使用）
# 用法: bash infra/scripts/git-push-retry.sh [branch]
# 默认分支: cursor/mvp-s0-monorepo-scaffold

set -euo pipefail

BRANCH="${1:-cursor/mvp-s0-monorepo-scaffold}"
MAX_ATTEMPTS=5
WAIT_SEC=3

cd "$(git rev-parse --show-toplevel)"

echo "推送到 origin/$BRANCH（最多 ${MAX_ATTEMPTS} 次）..."

for attempt in $(seq 1 "$MAX_ATTEMPTS"); do
  echo "--- 第 ${attempt}/${MAX_ATTEMPTS} 次 ---"
  if git push -u origin "$BRANCH"; then
    echo "✅ 推送成功"
    exit 0
  fi
  if [[ "$attempt" -lt "$MAX_ATTEMPTS" ]]; then
    echo "⚠️ 失败，${WAIT_SEC}s 后重试..."
    sleep "$WAIT_SEC"
    WAIT_SEC=$((WAIT_SEC * 2))
  fi
done

echo "❌ 推送失败。请先运行: bash infra/scripts/github-network-check.sh"
exit 1
