/**
 * @file corp-portal.js
 * @purpose Root Light-DOM shell mounting <corp-header>, <corp-footer>, <corp-global>,
 *          <corp-docs>, <streaming-portal>, and <flow-page-switcher>.
 */

import { LitElement, html, nothing } from 'pkg/lit';
import { Inori } from 'core/util/inori.js';
import 'ui/flow-page-switcher.js';

'use strict';

export class CorpPortal extends LitElement {
    static get properties() {
        return {
            configUrl: { type: String, attribute: 'config-url' },
            _inori: { state: true },
            _href: { state: true }
        };
    }

    constructor() {
        super();
        this.configUrl = '../scripts/dev.json';
        this._inori = null;
        this._href = '/marketplace/catalog';
    }

    createRenderRoot() {
        return this;
    }

    async connectedCallback() {
        super.connectedCallback();
        this._inori = await Inori(this.configUrl);
        this.addEventListener('corp-nav', (e) => {
            if (e.detail?.href) {
                this._href = e.detail.href;
            }
        });
    }

    render() {
        if (!this._inori) {
            return html`<div class="container py-5 text-center text-muted">Loading Okaneda.com...</div>`;
        }
        const header = this._inori.env.content.getCorpHeader();
        const routes = Object.keys(this._inori.env.content.getBusinessLogic().flowRouting || {});

        return html`
            <nav class="navbar navbar-expand-lg navbar-dark bg-dark px-3">
                <a class="navbar-brand fw-semibold" href="#/global-home">${header.brandLabel}</a>
                <div class="d-flex flex-wrap gap-2 ms-auto">
                    ${routes.map((route) => html`
                        <button
                            type="button"
                            class="btn btn-sm ${this._href === route ? 'btn-warning' : 'btn-outline-light'}"
                            @click="${() => { this._href = route; }}">
                            ${route.replace('/marketplace/', '')}
                        </button>
                    `)}
                </div>
            </nav>

            <main>
                <flow-page-switcher .inori="${this._inori}" .href="${this._href}"></flow-page-switcher>
            </main>

            <footer class="border-top py-3 text-center small text-muted mt-5">
                ${header.copyright}
            </footer>
        `;
    }
}

customElements.define('corp-portal', CorpPortal);
