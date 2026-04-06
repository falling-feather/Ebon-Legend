#!/usr/bin/env bash
# ============================================================
#  Linux 服务器一键：安装依赖 → 构建 → 对外提供静态预览（0.0.0.0:4173）
#
#  启动顺序：
#  ① 安装 Node.js LTS（含 npm）
#  ② chmod +x scripts/deploy-and-serve.sh
#  ③ 在仓库根目录执行：./scripts/deploy-and-serve.sh
#     或跳过安装（已有 node_modules）：./scripts/deploy-and-serve.sh skip
#  ④ 浏览器访问 http://服务器公网IP:4173 （防火墙放行 4173）
#
#  停止服务：Ctrl+C 或结束该进程
# ============================================================
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

SKIP_INSTALL=0
if [[ "${1:-}" == "skip" ]]; then
  SKIP_INSTALL=1
fi

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "请先安装 Node.js LTS（需包含 npm）。" >&2
  exit 1
fi

if [[ "$SKIP_INSTALL" -eq 0 ]]; then
  echo ""
  echo "==> npm ci / install"
  if [[ -f package-lock.json ]]; then
    npm ci
  else
    npm install
  fi
fi

echo ""
echo "==> 构建并启动预览（端口 4173，监听所有网卡）"
echo ""
echo "  —— 浏览器打开：http://<本机或服务器IP>:4173 ——"
echo ""

exec npm run deploy:serve
