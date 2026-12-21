<div align="center">

<img src="./assets/icon.svg" alt="TallyFrontend Icon" width="112" height="112" />

# TallyFrontend

**云记贝 — 基于 Vue 2 + Vuetify + Element UI 的全栈记账 Web 应用、管理后台与 UniApp 微信小程序，内置零后端纯前端 Demo 预览模式。**

<p>
  <a href="https://tally.lushan.tech/"><img src="https://img.shields.io/badge/在线预览-tally.lushan.tech-10B981?style=for-the-badge&logo=githubpages&logoColor=white" alt="在线预览" /></a>
  <a href="https://github.com/LuShan123888/TallyBackend"><img src="https://img.shields.io/badge/配套后端-TallyBackend-0EA5E9?style=for-the-badge&logo=springboot&logoColor=white" alt="TallyBackend" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge" alt="MIT License" /></a>
</p>

<p>
  <a href="./README.md">English</a> · <strong>简体中文</strong> · <a href="https://tally.lushan.tech/">直接打开在线 Demo 预览</a> · <a href="https://github.com/LuShan123888/TallyBackend">Spring Boot 后端仓库</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/hero-light.svg" />
  <img src="./assets/hero-dark.svg" alt="TallyFrontend 概览" width="100%" />
</picture>

</div>

---

## 零后端 Demo 预览模式

无需部署服务器即可完整体验。访问线上站点 `https://tally.lushan.tech/` 或本地执行 `npm run serve:demo` 时，前端会自动启用基于浏览器 `localStorage` 的 Axios 模拟适配器（`src/demo/mockAdapter.js`）：

- **开箱即用**：内置近 3 个月仿真账单、5 类账户、二级分类树、月度预算与后台数据，打开即进入主界面。
- **真实增删改查**：新增/修改/删除账单会实时联动更新账户余额、预算进度条与全部 Chart.js 图表。
- **一键切换后台 & 重置**：左下角悬浮条支持在**个人账本**与**管理后台**间一键切换，并可随时恢复初始演示数据。
- **兼容真实后端**：本地开发运行 `npm run serve` 或访问 `?mode=live` 即可直连 [TallyBackend](https://github.com/LuShan123888/TallyBackend)。

---

## 核心模块

- **账本首页** (`/home`) — 按日聚合账单、支出/收入/转账快速录入、月份与关键字检索、月度预算条、模拟 OCR 识别填单。
- **多账户管理** (`/account`) — 净资产/总资产/总负债统计、金额隐私隐藏、6 类账户分组维护。
- **图表统计** (`/statistics`) — 按月/年切换、Chart.js 柱状图/饼图/净资产折线图、点击分类下钻查看二级占比。
- **个人中心** (`/mine`) — 深色模式、自定义账单分类树（支持拖拽排序）、个人资料与意见反馈。
- **管理后台** (`/admin`) — 监控概览、用户/角色/权限管理、默认分类配置、反馈处理与数据导出。
- **微信小程序** (`uniapp/`) — 基于 UniApp 的跨端小程序源码。

---

## 快速开始

```bash
git clone https://github.com/LuShan123888/TallyFrontend.git
cd TallyFrontend

npm install --legacy-peer-deps

# 启动零后端 Demo 模式（http://localhost:8000）
NODE_OPTIONS=--openssl-legacy-provider npm run serve:demo

# 启动标准开发模式（对接本地 TallyBackend）
NODE_OPTIONS=--openssl-legacy-provider npm run serve

# 构建 Demo 静态站点并部署到 GitHub Pages
NODE_OPTIONS=--openssl-legacy-provider npm run build:demo
npm run deploy
```

> Node.js 18+ 环境需附带 `NODE_OPTIONS=--openssl-legacy-provider` 以兼容 Webpack 4 / Vue CLI 4。

## 相关链接

- [在线 Demo 预览（https://tally.lushan.tech/）](https://tally.lushan.tech/)
- [TallyBackend 后端服务仓库](https://github.com/LuShan123888/TallyBackend)
- [English README](./README.md)

## 许可证

[MIT](./LICENSE) © [LuShan123888](https://github.com/LuShan123888)
