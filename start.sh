#!/usr/bin/env bash
set -e

# =============================================================================
# FreeList — 一键启动
# 🍅 番茄钟 · 📊 四象限 · 🎵 音乐 · 📋 任务管理
# =============================================================================

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo ""
echo "  ╔══════════════════════════════════════╗"
echo "  ║    🍅 FreeList                        ║"
echo "  ║    番茄钟 · 四象限 · 音乐 · 任务管理  ║"
echo "  ╚══════════════════════════════════════╝"
echo ""

# ── 检查依赖 ──
echo -e "${CYAN}🔍 检查环境…${NC}"

if ! command -v node &>/dev/null; then
  echo -e "${RED}❌ 请先安装 Node.js 18+${NC}"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo -e "  npm install …"
  npm install
  echo -e "${GREEN}  ✅ 依赖安装完成${NC}"
fi

# ── 选择模式 ──
MODE="${1:-dev}"

case "$MODE" in
  dev|development)
    echo -e "${CYAN}🚀 启动开发服务器 (port 3001)${NC}"
    echo ""
    npx vite --host 0.0.0.0 --port 3001
    ;;
  build)
    echo -e "${CYAN}🏗️  构建生产版本…${NC}"
    npm run build
    echo -e "${GREEN}✅ 构建完成，输出到 dist/${NC}"
    ;;
  preview|prod|production)
    if [ ! -d "dist" ] || [ ! -f "dist/index.html" ]; then
      echo -e "${YELLOW}⚠️  未构建，先构建…${NC}"
      npm run build
    fi
    echo -e "${CYAN}🌐 启动生产服务器 (port 3001)${NC}"
    echo ""
    node server.mjs
    ;;
  *)
    echo -e "${YELLOW}用法: ./start.sh [dev|build|preview]${NC}"
    echo "  dev      — 开发服务器（默认）"
    echo "  build    — 构建生产版本"
    echo "  preview  — 生产预览（静态文件服务器）"
    exit 1
    ;;
esac
