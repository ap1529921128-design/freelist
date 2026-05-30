# 🍅 FreeList

> **番茄钟 · 四象限矩阵 · 音乐 · 任务管理**
> Free your tasks. 一个干净、快速、自托管的效率工具。

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?logo=tailwindcss)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?logo=pwa)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ 功能一览

| 功能 | 说明 |
|------|------|
| 📋 **任务管理** | CRUD、自定义清单、优先级 P1-P4、到期日期、全文搜索 |
| 🍅 **番茄钟** | 25min 专注 / 5min 小憩 / 15min 长休、进度环、统计 |
| 📊 **四象限矩阵** | 艾森豪威尔矩阵、拖拽分类、新建/完成/删除 |
| 🎵 **音乐** | 网易云搜索、播放列表、进度条、音量控制 |
| 🌗 **暗色模式** | Swiss IKB 蓝 ↔ Midnight Ink 金辉 |
| 📱 **PWA** | 可安装到手机/桌面，离线可用 |

所有数据存储在浏览器 **localStorage** 中，无需注册、无服务器、隐私安全。

---

## 🚀 一键启动

```bash
# 1. 检查依赖（自动安装缺失项）
./check-deps.sh

# 2. 启动（开发模式，默认端口 3001）
./start.sh

# 生产模式
./start.sh preview

# 仅构建
./start.sh build
```

或者手动：

```bash
npm install
npm run dev            # 开发 → http://localhost:3001
npm run build          # 构建
node server.mjs        # 生产预览 → http://localhost:3001
```

---

## 📦 技术栈

| 层 | 技术 |
|---|---|
| 框架 | React 19 + TypeScript |
| 构建 | Vite 8 |
| 样式 | Tailwind CSS v4 + 原生 CSS Token |
| 状态 | Zustand + React Hooks |
| 图标 | Lucide React |
| PWA | vite-plugin-pwa (Workbox) |
| 音乐 API | 网易云音乐（需本地 NeteaseCloudMusicApi） |

---

## 🏗 项目结构

```
freelist/
├── src/
│   ├── store/app.ts          → 任务状态 (Zustand)
│   ├── components/           → FreeList 任务管理组件
│   │   ├── Sidebar.tsx       → 左侧导航 + 搜索 + 清单
│   │   ├── TaskInput.tsx     → 任务输入/内联编辑
│   │   └── TaskList.tsx      → 任务列表
│   ├── features/             → 从 ticktick-lite 集成的功能
│   │   ├── pomodoro/         → 🍅 番茄钟
│   │   ├── matrix/           → 📊 四象限矩阵
│   │   └── music/            → 🎵 音乐
│   ├── shared/               → 通用 Hooks
│   ├── styles/               → ticktick-lite CSS Token
│   ├── types.ts              → 全部类型定义
│   ├── App.tsx               → 主应用 (4 Tab 导航)
│   ├── main.tsx              → 入口
│   └── index.css             → Swiss 设计 Token + 导航样式
├── server.mjs                → 生产静态服务器
├── start.sh                  → 一键启动脚本
├── check-deps.sh             → 依赖检查脚本
├── CHANGELOG.md              → 变更日志
└── README.md                 ← 你在这里
```

---

## 🎨 设计系统

**两种设计风格并存，通过 Tab 切换：**

### 任务管理 → Swiss International

| Token | 值 | 用途 |
|---|---|---|
| `--paper` | `#fafaf8` | 暖白底色 |
| `--ink` | `#0a0a0a` | 深黑文字 |
| `--accent` | `#002FA7` | IKB 蓝 |
| `--radius-sm` | `2px` | 极简直角 |

暗色：Midnight Ink（金辉 `#d4a04a` 点缀）

### 番茄钟/四象限/音乐 → Guizang Editorial

出自 [guizang-social-card-skill](https://github.com/op7418/guizang-social-card-skill)，暖纸色调 `#f5f0e8`，衬线标题，纸纹质感。

---

## 🧪 依赖

- Node.js 18+
- npm

（音乐功能需要本地运行 [NeteaseCloudMusicApi](https://github.com/Binaryify/NeteaseCloudMusicApi) 在端口 3000）

---

## 📝 许可证

MIT — 随便用，随便改，随便发。
