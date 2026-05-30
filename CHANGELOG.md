# Changelog

All notable changes to FreeList will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] — 2026-05-30

### Added

- **🍅 番茄钟** — 从 ticktick-lite 集成。25min 专注 / 5min 小憩 / 15min 长休，进度环动画，今日统计，可自定义设置
- **📊 四象限矩阵** — 艾森豪威尔矩阵，拖拽分类任务到四象限，新建/完成/删除
- **🎵 音乐** — 网易云搜索、播放列表管理、进度控制、音量调节
- **🔽 底部导航栏** — 4 Tab 切换：任务 / 番茄钟 / 四象限 / 音乐
- **📜 一键启动脚本** `start.sh` — 支持 dev / build / preview 三种模式
- **🔍 依赖检查脚本** `check-deps.sh` — 自动检测 Node/npm/依赖，缺失自动安装
- **🔗 Vite 代理** — 配置 `/api/netease` 代理到网易云 API

### Changed

- `App.tsx` 重构为统一外壳，支持多视图切换
- 项目结构新增 `features/` 目录存放功能模块
- README 重写为开源友好格式

### Technical

- FreeList（React 19 + Tailwind CSS v4 + Zustand）与 ticktick-lite（React 19 + 原生 CSS）合并
- 两个设计系统共存：Swiss International 风格 + Guizang Editorial 风格
- PWA 支持保留，可安装到手机/桌面

---

## [0.1.1] — 2026-05-29

### Fixed

- 搜索时自动切换到「所有」视图，避免搜索被当前视图筛选项限制（Bug #1）

---

## [0.1.0] — 2026-05-29

### Added

- 任务 CRUD：创建、内联编辑、完成、删除
- 自定义清单管理（创建 / 删除）
- 优先级系统 P1-P4，P1/P2 带视觉标记
- 到期日期选择器，过期自动标红
- 视图筛选：所有 / 今天 / 即将 / 已完成
- 全文搜索
- 暗色模式切换（Midnight Ink 金辉色板）
- LocalStorage 数据持久化
- PWA（Service Worker + 离线缓存）
- Swiss International 设计系统（IKB 蓝 `#002FA7`，极简无装饰）
