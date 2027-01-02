/**
 * @file flow-editorial-page.js
 * @purpose Clean Google-Sites-style editorial page renderer for Real Estates and About routes.
 */

import { LitElement, html, nothing } from 'pkg/lit';

'use strict';

export class FlowEditorialPage extends LitElement {
    static get properties() {
        return {
            inori: { type: Object },
            context: { type: Object }
        };
    }

    createRenderRoot() {
        return this;
    }

    _nav(href) {
        this.dispatchEvent(new CustomEvent('corp-nav', {
            detail: { href },
            bubbles: true,
            composed: true
        }));
    }

    render() {
        if (!this.inori || !this.context) return nothing;
        const ui = this.inori.env.content.getUi();
        const pages = ui.editorialPages || {};
        const page = pages[this.context.href] || Object.values(pages)[0];
        if (!page) return nothing;

        return html`
            <div class="container py-4">
                <header class="mb-4 pb-3 border-bottom">
                    <div class="okn-eyebrow mb-2">${page.eyebrow}</div>
                    <h1 class="h2 fw-bold mb-2">${page.title}</h1>
                    <p class="text-secondary mb-0">${page.subtitle}</p>
                </header>

                <div class="row row-cols-1 row-cols-md-2 g-4">
                    ${(page.cards || []).map((card) => html`
                        <div class="col">
                            <article class="card okn-card h-100 p-4 d-flex flex-column justify-content-between">
                                <div>
                                    <h3 class="h5 fw-semibold mb-2">${card.title}</h3>
                                    <p class="small text-secondary mb-4">${card.body}</p>
                                </div>
                                <div>
                                    <button
                                        type="button"
                                        class="btn btn-sm btn-okn-primary"
                                        @click="${() => this._nav(card.href)}">
                                        ${card.ctaLabel} →
                                    </button>
                                </div>
                            </article>
                        </div>
                    `)}
                </div>
            </div>
        `;
    }
}

customElements.define('flow-editorial-page', FlowEditorialPage);
