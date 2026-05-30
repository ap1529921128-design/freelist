#!/usr/bin/env bash
set -e

# =============================================================================
# FreeList — 一键检查依赖
# =============================================================================

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo ""
echo "  ╔══════════════════════════════════════╗"
echo "  ║   🔍 FreeList 依赖检查              ║"
echo "  ║   🍅番茄钟 · 📊四象限 · 🎵音乐      ║"
echo "  ╚══════════════════════════════════════╝"
echo ""

# ── 1. Node.js ──
echo -n "  [1/4] Node.js …… "
if command -v node &>/dev/null; then
  NODE_VER=$(node -v)
  echo -e "${GREEN}✅ ${NODE_VER}${NC}"
else
  echo -e "${RED}❌ 未安装${NC}"
  echo "        请安装 Node.js 18+："
  echo "        https://nodejs.org/"
  exit 1
fi

# ── 2. npm ──
echo -n "  [2/4] npm ……… "
if command -v npm &>/dev/null; then
  NPM_VER=$(npm -v)
  echo -e "${GREEN}✅ v${NPM_VER}${NC}"
else
  echo -e "${RED}❌ 未安装${NC}"
  exit 1
fi

# ── 3. 依赖 ──
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo -n "  [3/4] 依赖安装 … "
if [ ! -d "node_modules" ]; then
  echo -e "${YELLOW}⚠️  未安装，正在安装…${NC}"
  npm install
  echo -e "         ${GREEN}✅ 安装完成${NC}"
else
  echo -e "${GREEN}✅ 已安装${NC}"

  # 检查是否有缺失
  MISSING=$(node -e "
    const pkg = require('./package.json');
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    let missing = [];
    for (const [name] of Object.entries(deps)) {
      try { require.resolve(name); } catch { missing.push(name); }
    }
    console.log(missing.join(' '));
  " 2>/dev/null)

  if [ -n "$MISSING" ]; then
    echo -e "         ${YELLOW}⚠️  有缺失依赖: ${MISSING}${NC}"
    echo -e "         ${YELLOW}运行 npm install 补装…${NC}"
    npm install
    echo -e "         ${GREEN}✅ 补装完成${NC}"
  fi
fi

# ── 4. 构建 ──
echo -n "  [4/4] 构建产物 … "
if [ -d "dist" ] && [ -f "dist/index.html" ]; then
  echo -e "${GREEN}✅ 就绪${NC}"
else
  echo -e "${YELLOW}⚠️  未构建，正在构建…${NC}"
  npm run build
  echo -e "         ${GREEN}✅ 构建完成${NC}"
fi

echo ""
echo -e "  ${GREEN}╔══════════════════════════════════════╗${NC}"
echo -e "  ${GREEN}║   ✅ 一切就绪，可以启动！            ║${NC}"
echo -e "  ${GREEN}╚══════════════════════════════════════╝${NC}"
echo ""
echo "  启动命令："
echo "    ./start.sh"
echo ""
