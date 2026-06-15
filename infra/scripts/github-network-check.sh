#!/usr/bin/env bash
# GitHub 网络诊断（无需 sudo）
# 用法: bash infra/scripts/github-network-check.sh

set -uo pipefail

CANDIDATE_IPS=(
  "20.205.243.166"
  "140.82.114.4"
  "140.82.121.4"
)

echo "=== GitHub 网络诊断 ==="
echo "时间: $(date '+%Y-%m-%d %H:%M:%S')"
echo ""

echo "--- DNS ---"
echo -n "github.com -> "; dig +short github.com 2>/dev/null | head -1 || echo "解析失败"
echo -n "ssh.github.com -> "; dig +short ssh.github.com 2>/dev/null | head -1 || echo "解析失败"
echo ""

echo "--- 本地代理端口 ---"
FOUND_PROXY=0
for p in 7890 7897 1080 1087 10808 33210; do
  if nc -z -w 1 127.0.0.1 "$p" 2>/dev/null; then
    echo "  检测到代理端口: 127.0.0.1:$p"
    FOUND_PROXY=1
  fi
done
[[ "$FOUND_PROXY" -eq 0 ]] && echo "  未检测到常见本地代理端口"
echo ""

echo "--- HTTPS 直连 (8s 超时) ---"
curl -s -o /dev/null -w "  github.com: %{time_total}s HTTP %{http_code}\n" --connect-timeout 8 https://github.com || echo "  github.com: 失败"
curl -s -o /dev/null -w "  login/device: %{time_total}s HTTP %{http_code}\n" --connect-timeout 8 https://github.com/login/device || echo "  login/device: 失败"
curl -s -o /dev/null -w "  api.github.com: %{time_total}s HTTP %{http_code}\n" --connect-timeout 8 https://api.github.com || echo "  api.github.com: 失败"
echo ""

echo "--- HTTPS 指定 IP 探测 ---"
BEST_IP=""
BEST_MS=999999
for ip in "${CANDIDATE_IPS[@]}"; do
  MS=$(curl -s -o /dev/null -w "%{time_total}" --connect-timeout 6 --resolve github.com:443:"$ip" https://github.com 2>/dev/null || echo "999")
  CODE=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 6 --resolve github.com:443:"$ip" https://github.com 2>/dev/null || echo "000")
  DEV_CODE=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 6 --resolve github.com:443:"$ip" https://github.com/login/device 2>/dev/null || echo "000")
  echo "  $ip -> github HTTP $CODE, device HTTP $DEV_CODE, ${MS}s"
  if [[ "$CODE" == "200" || "$DEV_CODE" == "302" ]]; then
    MS_INT=${MS%%.*}
    if [[ "$MS_INT" -lt "$BEST_MS" ]]; then
      BEST_MS=$MS_INT
      BEST_IP=$ip
    fi
  fi
done
echo ""

echo "--- SSH (443) ---"
SSH_OUT=$(ssh -T git@github.com 2>&1 | head -1) || true
echo "  $SSH_OUT"
echo ""

echo "=== 建议 ==="
if echo "$SSH_OUT" | grep -q "successfully authenticated"; then
  echo "✅ SSH 可用 —— 请只用 git push/pull（不要用 HTTPS）"
  echo "   远程: git@github.com:JFXBzh/nidong.git"
else
  echo "❌ SSH 未就绪 —— 请先在 GitHub 添加 SSH 公钥"
fi

if [[ -n "$BEST_IP" ]]; then
  echo "✅ 建议 hosts 固定 IP: $BEST_IP"
  echo "   执行: sudo GITHUB_IP=$BEST_IP bash infra/scripts/optimize-github-network.sh"
elif [[ "$FOUND_PROXY" -eq 1 ]]; then
  echo "⚠️  HTTPS 不稳定，检测到本地代理 —— 执行: source infra/scripts/github-proxy-env.sh"
else
  echo "⚠️  HTTPS 不稳定且无代理 —— 请开 Clash/V2Ray 或执行 hosts 加速脚本"
fi

echo ""
echo "创建仓库请在浏览器打开（可配合系统代理）: https://github.com/new"
