<div align="center">

<img src="./assets/icon.svg" alt="TallyFrontend Icon" width="112" height="112" />

# TallyFrontend

**云记贝 (Tally) — Personal bookkeeping web app, admin console, and UniApp WeChat Mini Program with built-in Zero-Backend Demo Mode.**

<p>
  <a href="https://tally.lushan.tech/"><img src="https://img.shields.io/badge/Live_Demo-tally.lushan.tech-10B981?style=for-the-badge&logo=githubpages&logoColor=white" alt="Live Demo" /></a>
  <a href="https://github.com/LuShan123888/TallyBackend"><img src="https://img.shields.io/badge/Backend-TallyBackend-0EA5E9?style=for-the-badge&logo=springboot&logoColor=white" alt="TallyBackend" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge" alt="MIT License" /></a>
</p>

<p>
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a> · <a href="https://tally.lushan.tech/">Try Live Zero-Backend Demo</a> · <a href="https://github.com/LuShan123888/TallyBackend">Spring Boot Backend</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/hero-light.svg" />
  <img src="./assets/hero-dark.svg" alt="TallyFrontend Preview" width="100%" />
</picture>

</div>

---

## Zero-Backend Demo Mode

No server required to preview! When deployed to GitHub Pages (`https://tally.lushan.tech/`) or started with `npm run serve:demo`, TallyFrontend activates an Axios mock adapter (`src/demo/mockAdapter.js`) backed by browser `localStorage`:

- **Instant entry**: Pre-seeded with multi-month ledger bills, 5 accounts (bank, WeChat, Yu'e Bao, credit card, transit card), categories, budgets, and admin records.
- **Real CRUD & charts**: Adding, editing, or deleting bills immediately updates account balances, budget progress bars, and Chart.js bar/pie/line analytics.
- **Dual-portal preview**: Switch between the **User Ledger** (`/home`) and **Admin Dashboard** (`/admin/home`), or click **Reset Data** anytime from the floating Demo bar.
- **Live backend compatible**: Pass `?mode=live` or run `npm run serve` to connect directly to [TallyBackend](https://github.com/LuShan123888/TallyBackend).

---

## Key Features

- **Bookkeeping & Budgets** (`/home`) — Daily grouped ledger, quick expense/income/transfer forms, keyword & month search, budget progress bar, and simulated OCR receipt fill.
- **Multi-Account Assets** (`/account`) — Net worth, assets vs. liabilities breakdown, hide-balance toggle, and 6 account types.
- **Interactive Analytics** (`/statistics`) — Monthly/yearly switch, Chart.js bar/pie/net-asset line charts, and drill-down category breakdown.
- **Personal Center** (`/mine`) — Dark mode toggle, custom drag-to-reorder bill category tree, profile editor, and feedback submission.
- **Admin Console** (`/admin`) — System overview monitors, RBAC user/role/permission tables, default category tree, and feedback management.
- **WeChat Mini Program** (`uniapp/`) — Cross-platform UniApp companion client.

---

## Quick Start

```bash
git clone https://github.com/LuShan123888/TallyFrontend.git
cd TallyFrontend

npm install --legacy-peer-deps

# Run locally in Zero-Backend Demo Mode (http://localhost:8000)
NODE_OPTIONS=--openssl-legacy-provider npm run serve:demo

# Run locally against TallyBackend (http://127.0.0.1:8080)
NODE_OPTIONS=--openssl-legacy-provider npm run serve

# Build static Demo bundle for GitHub Pages
NODE_OPTIONS=--openssl-legacy-provider npm run build:demo
npm run deploy
```

> On Node.js 18+, pass `NODE_OPTIONS=--openssl-legacy-provider` for Webpack 4 / Vue CLI 4 compatibility.

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Core | Vue 2.6, Vue Router, Vuex |
| UI | Vuetify 2.4 + Element UI 2.4 |
| Charts | Chart.js + Vue-ChartJS |
| HTTP & Demo | Axios + Custom `localStorage` Mock Adapter (`src/demo/`) |
| Mini Program | UniApp (`uniapp/`) |

## Related

- [Live Demo (`https://tally.lushan.tech/`)](https://tally.lushan.tech/)
- [TallyBackend — Spring Boot API Server](https://github.com/LuShan123888/TallyBackend)
- [简体中文文档](./README.zh-CN.md)

## License

[MIT](./LICENSE) © [LuShan123888](https://github.com/LuShan123888)
