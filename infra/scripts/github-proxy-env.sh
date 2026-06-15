# 本地代理环境变量（Clash / Surge 等）
# 用法: source infra/scripts/github-proxy-env.sh
# 撤销: unset http_proxy https_proxy ALL_PROXY GH_TOKEN

detect_port() {
  for p in 7890 7897 1080 1087 10808; do
    if nc -z -w 1 127.0.0.1 "$p" 2>/dev/null; then
      echo "$p"
      return 0
    fi
  done
  return 1
}

PORT=$(detect_port) || {
  echo "未检测到本地代理端口 (7890/7897/1080...)，请先启动 Clash 等代理工具"
  return 1 2>/dev/null || exit 1
}

export http_proxy="http://127.0.0.1:${PORT}"
export https_proxy="http://127.0.0.1:${PORT}"
export ALL_PROXY="socks5://127.0.0.1:${PORT}"
export GH_TOKEN=""

echo "已启用代理 -> 127.0.0.1:${PORT}"
echo "  http_proxy=$http_proxy"
echo "  https_proxy=$https_proxy"
