# GitHub 访问加速（macOS / Linux）
# 用法:
#   bash infra/scripts/optimize-github-network.sh --check   # 探测最佳 IP（无需 sudo）
#   sudo bash infra/scripts/optimize-github-network.sh        # 写入 /etc/hosts
#   sudo bash infra/scripts/optimize-github-network.sh --remove

set -euo pipefail

MARKER_BEGIN="# >>> nidong-github-hosts begin >>>"
MARKER_END="# <<< nidong-github-hosts end <<<"
HOSTS_FILE="/etc/hosts"

CANDIDATE_IPS=(
  "140.82.114.4"
  "140.82.121.4"
  "20.205.243.166"
)

GITHUB_IP="${GITHUB_IP:-}"

pick_best_ip() {
  local best_ip="" best_score=999999
  for ip in "${CANDIDATE_IPS[@]}"; do
    local t code dev
    t=$(curl -s -o /dev/null -w "%{time_total}" --connect-timeout 6 --resolve github.com:443:"$ip" https://github.com 2>/dev/null || echo "999")
    code=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 6 --resolve github.com:443:"$ip" https://github.com 2>/dev/null || echo "000")
    dev=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 6 --resolve github.com:443:"$ip" https://github.com/login/device 2>/dev/null || echo "000")
    local ms=${t%%.*}
    echo "  探测 $ip -> github=$code device=$dev ${t}s"
    if [[ "$code" == "200" || "$dev" == "302" ]] && [[ "$ms" -lt "$best_score" ]]; then
      best_score=$ms
      best_ip=$ip
    fi
  done
  echo "$best_ip"
}

remove_hosts() {
  if [[ ! -f "$HOSTS_FILE" ]]; then return 0; fi
  if grep -q "$MARKER_BEGIN" "$HOSTS_FILE" 2>/dev/null; then
    sed -i.bak "/$MARKER_BEGIN/,/$MARKER_END/d" "$HOSTS_FILE"
    echo "已移除 GitHub hosts 加速条目"
  else
    echo "未找到 GitHub hosts 条目"
  fi
}

add_hosts() {
  if [[ -z "$GITHUB_IP" ]]; then
    echo "正在探测最佳 GitHub IP..."
    GITHUB_IP=$(pick_best_ip)
  fi
  if [[ -z "$GITHUB_IP" ]]; then
    echo "❌ 所有候选 IP 均不可用，请改用代理: source infra/scripts/github-proxy-env.sh"
    exit 1
  fi

  if grep -q "$MARKER_BEGIN" "$HOSTS_FILE" 2>/dev/null; then
    remove_hosts
  fi

  cat >> "$HOSTS_FILE" <<EOF
$MARKER_BEGIN
$GITHUB_IP github.com
$GITHUB_IP gist.github.com
$MARKER_END
EOF
  echo "✅ 已写入 hosts -> $GITHUB_IP"
}

flush_dns() {
  if [[ "$(uname)" == "Darwin" ]]; then
    dscacheutil -flushcache 2>/dev/null || true
    killall -HUP mDNSResponder 2>/dev/null || true
    echo "已刷新 DNS 缓存"
  fi
}

verify() {
  echo "--- 验证 ---"
  curl -s -o /dev/null -w "github.com: %{time_total}s HTTP %{http_code}\n" --connect-timeout 10 https://github.com || true
  curl -s -o /dev/null -w "device: %{time_total}s HTTP %{http_code}\n" --connect-timeout 10 https://github.com/login/device || true
  ssh -T git@github.com 2>&1 | head -1 || true
}

if [[ "${1:-}" == "--check" ]]; then
  echo "=== IP 探测（不修改系统）==="
  pick_best_ip | { read -r ip; [[ -n "$ip" ]] && echo "推荐 IP: $ip" || echo "无可用 IP，请用代理"; }
  exit 0
fi

if [[ "${1:-}" == "--remove" ]]; then
  if [[ "$(id -u)" -ne 0 ]]; then echo "请 sudo 运行"; exit 1; fi
  remove_hosts
  flush_dns
  exit 0
fi

if [[ "$(id -u)" -ne 0 ]]; then
  echo "请使用 sudo 运行: sudo bash $0"
  echo "或先探测: bash $0 --check"
  exit 1
fi

add_hosts
flush_dns
verify
echo ""
echo "Git 操作建议: 只用 SSH，推送: bash infra/scripts/git-push-retry.sh"
