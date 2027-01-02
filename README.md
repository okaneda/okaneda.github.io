# Okaneda.com — Modular Lit Portal Template

This archive contains the modular Lit portal template, externalized JSON configurations, functional utilities, flow-layout components, Markdown documentation, and production Webpack configuration for **Okaneda.com**.

## Structure

- `disty/scripts/portal-webui/webpack.ui.js`— Single-entry Webpack bundler (`corp-portal.min.js`)
- `scripts/dev.json`& `scripts/prod.json`— Externalized configuration, UI copy, roles, business rules, resources, and catalog
- `index.html`& `index.prod.html`— Dev and Prod SPA entry points
- `util/`— Functional utilities (`state.js`, `utils.js`, `content.js`, `bitcoin.js`, `acl.js`, `inori.js`)
- `flow-*.js`& `corp-portal.js`— Lit flow-layout components
- `content/**/*.md`— Externalized Markdown documentation and legal policies

- `corp-markdown.js`, `corp-toc.js`, `flow-docs-viewer.js` — Reusable Light-DOM Lit components for fetching, sanitizing, styling, and navigating Markdown documentation and legal policies
