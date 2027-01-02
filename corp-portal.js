/**
 * @file corp-portal.js
 * @purpose Root Light-DOM shell styled after "お金が入る、あなたへ。" mounting navigation,
 *          live Japanese/English language toggle, <flow-page-switcher>, and footer from JSON.
 */

import 'pkg/bootstrap';
import { LitElement, html } from 'pkg/lit';
import { Inori } from 'core/util/inori.js';
import { _normalizePath } from 'core/util/utils.js';
import 'ui/flow-page-switcher.js';

'use strict';

export class CorpPortal extends LitElement {
    static get properties() {
        return {
            configUrl: { type: String, attribute: 'config-url' },
            _inori: { state: true },
            _href: { state: true },
            _openMenu: { state: true },
            _tick: { state: true }
        };
    }

    constructor() {
        super();
        this.configUrl = './scripts/dev.json';
        this._inori = null;
        this._href = '/home';
        this._openMenu = '';
        this._tick = 0;
        this._onHashChange = () => this._syncRouteFromHash();
        this._onState = () => { this._tick += 1; };
    }

    createRenderRoot() {
        return this;
    }

    async connectedCallback() {
        super.connectedCallback();
        window.addEventListener('hashchange', this._onHashChange);
        window.addEventListener('okaneda-state-change', this._onState);
        this._inori = await Inori(this.configUrl);
        const meta = this._inori.env.content.getMeta();
        if (meta.appTitle) document.title = meta.appTitle;
        this._syncRouteFromHash();
        this.addEventListener('corp-nav', (e) => {
            if (e.detail?.href) {
                this._navigate(e.detail.href);
            }
        });
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        window.removeEventListener('hashchange', this._onHashChange);
        window.removeEventListener('okaneda-state-change', this._onState);
    }

    _syncRouteFromHash() {
        if (!this._inori) return;
        const defaultRoute = this._inori.env.content.getMeta().defaultRoute || '/home';
        this._href = _normalizePath(window.location.hash) || defaultRoute;
    }

    _navigate(href) {
        const nextHref = _normalizePath(href);
        if (!nextHref) return;
        this._href = nextHref;
        this._openMenu = '';
        window.history.replaceState(null, '', `#${nextHref}`);
    }

    render() {
        if (!this._inori) {
            return html`<div class="container py-5 text-center text-muted">Loading お金が入る、あなたへ。...</div>`;
        }
        const header = this._inori.env.content.getCorpHeader();
        const brand = this._inori.env.content.getUi().brand || {};
        const navItems = header.navItems || [];
        const languages = header.languages || [];
        const activeLang = this._inori.env.lang();

        return html`
            <div class="d-flex flex-column min-vh-100">
                <header class="okn-navbar sticky-top">
                    <div class="container d-flex flex-wrap align-items-center justify-content-between py-2 gap-3">
                        <a
                            class="okn-brand"
                            href="#/home"
                            @click="${(e) => { e.preventDefault(); this._navigate('/home'); }}">
                            ${brand.markSrc ? html`<img src="${brand.markSrc}" alt="${brand.logoAlt || header.brandLabel}" class="okn-brand-mark" />` : ""}
                            <span>${brand.jpTitle || header.brandLabel}</span>
                            <span class="okn-brand-sub">${brand.enSubtitle}</span>
                        </a>

                        <div class="d-flex flex-wrap align-items-center gap-2">
                            <nav class="d-flex flex-wrap align-items-center gap-1">
                                ${navItems.map((item) => {
                                    const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                                    const isActive = this._href === item.href ||
                                        (hasChildren && item.children.some((c) => c.href === this._href));
                                    if (!hasChildren) {
                                        return html`
                                            <a
                                                class="nav-link okn-nav-link ${isActive ? 'active' : ''}"
                                                href="#${item.href}"
                                                @click="${(e) => { e.preventDefault(); this._navigate(item.href); }}">
                                                ${item.label}
                                            </a>
                                        `;
                                    }
                                    return html`
                                        <div class="dropdown position-relative">
                                            <button
                                                type="button"
                                                class="btn btn-link text-decoration-none dropdown-toggle okn-nav-link ${isActive ? 'active' : ''}"
                                                @click="${() => { this._openMenu = this._openMenu === item.label ? '' : item.label; }}">
                                                ${item.label}
                                            </button>
                                            ${this._openMenu === item.label ? html`
                                                <ul class="dropdown-menu okn-dropdown show" style="position:absolute; top:100%; right:0;">
                                                    ${item.children.map((child) => child.divider ? html`
                                                        <li><hr class="dropdown-divider"></li>
                                                    ` : html`
                                                        <li>
                                                            <a
                                                                class="dropdown-item ${this._href === child.href ? 'active' : ''}"
                                                                href="#${child.href}"
                                                                @click="${(e) => { e.preventDefault(); this._navigate(child.href); }}">
                                                                ${child.label}
                                                            </a>
                                                        </li>
                                                    `)}
                                                </ul>
                                            ` : ''}
                                        </div>
                                    `;
                                })}
                            </nav>

                            ${languages.length ? html`
                                <div class="btn-group btn-group-sm ms-lg-2" role="group" aria-label="Language">
                                    ${languages.map((lang) => html`
                                        <button
                                            type="button"
                                            class="btn ${activeLang === lang.code ? 'btn-dark' : 'btn-outline-secondary'}"
                                            @click="${() => this._inori.env.setLang(lang.code)}">
                                            ${lang.label}
                                        </button>
                                    `)}
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </header>

                <main class="flex-grow-1">
                    <flow-page-switcher .inori="${this._inori}" .href="${this._href}"></flow-page-switcher>
                </main>

                <footer class="okn-footer">
                    <div class="container d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
                        <div class="d-flex align-items-center gap-2">
                            ${brand.markSrc ? html`<img src="${brand.markSrc}" alt="${brand.logoAlt || header.brandLabel}" class="okn-footer-logo" />` : ""}
                            <span>${header.copyright}</span>
                        </div>
                        <div class="d-flex gap-3">
                            <a href="#/about/vision" class="text-decoration-none text-secondary" @click="${(e) => { e.preventDefault(); this._navigate('/about/vision'); }}">${brand.footerLinks?.vision || 'Vision'}</a>
                            <a href="#/about/investor-relation" class="text-decoration-none text-secondary" @click="${(e) => { e.preventDefault(); this._navigate('/about/investor-relation'); }}">${brand.footerLinks?.investor || 'Investor Relations'}</a>
                            <a href="#/about/privacy-policy" class="text-decoration-none text-secondary" @click="${(e) => { e.preventDefault(); this._navigate('/about/privacy-policy'); }}">${brand.footerLinks?.privacy || 'Privacy Policy'}</a>
                            <a href="#/about/term-of-use" class="text-decoration-none text-secondary" @click="${(e) => { e.preventDefault(); this._navigate('/about/term-of-use'); }}">${brand.footerLinks?.terms || 'Terms of Use'}</a>
                        </div>
                    </div>
                </footer>
            </div>
        `;
    }
}

customElements.define('corp-portal', CorpPortal);
