# Okaneda.com — Modular Lit Portal Template

This archive contains the modular Lit portal template styled after **"お金が入る、あなたへ。"** with live English/日本語 switching, a unified **eBay-Style Marketplace & Auctions** hub, **Real Estates & Rental Management Portal** content, and dynamic Markdown rendering.

## Structure

- `index.html` & `index.prod.html` — Dev and Prod SPA entry points at root
- `corp-portal.js`, `flow-*.js`, `corp-markdown.js`, `corp-toc.js` — Reusable Lit flow-layout and Markdown components
- `util/` — Functional utilities (`state.js`, `utils.js`, `content.js`, `bitcoin.js`, `acl.js`, `inori.js`)
- `content/**/*.md` — Externalized Markdown documentation (`marketplace/`, `auctions/`, `real-estates/`, `healthcare/`, `sign-up/`)
- `scripts/dev.json` & `scripts/prod.json` — Externalized configuration, i18n, roles, business rules, resources, and catalog
- `disty/scripts/portal-webui/webpack.ui.js` — Single-entry Webpack bundler (`corp-portal.min.js`)

- `assets/okaneda-logo.png` & `assets/okaneda-mark.svg` — Two-tone Deep Indigo (`#1A237E`) & Bitcoin Amber (`#F7931A`) Okaneda (money farm) business logo and navbar mark
