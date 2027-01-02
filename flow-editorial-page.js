/**
 * @file flow-editorial-page.js
 * @purpose Clean Google-Sites-style editorial page renderer for Real Estates and About routes,
 *          supporting embedded Video Production UI (<streaming-channels>) for okaneda.com Money Portal.
 */

import { LitElement, html, nothing } from 'pkg/lit';
import 'ui/streaming-channels.js';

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

    _renderVideoProduction(videoCfg) {
        if (!videoCfg) return nothing;
        const allStreams = this.inori.env.channels ? this.inori.env.channels() : (this.inori.env.content.getCatalog().streams || []);
        const matchedChannels = videoCfg.channelId
            ? allStreams.filter((c) => c.channelId === videoCfg.channelId)
            : allStreams.slice(0, 1);

        return html`
            <section class="card okn-card p-4 mb-4">
                <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                    <div>
                        <span class="badge badge-okn-btc mb-2">${videoCfg.badge}</span>
                        <h2 class="h4 fw-semibold mb-1">${videoCfg.title}</h2>
                        <p class="small text-secondary mb-0">${videoCfg.subtitle}</p>
                    </div>
                    ${videoCfg.streamHref ? html`
                        <button
                            type="button"
                            class="btn btn-sm btn-okn-btc"
                            @click="${() => this._nav(videoCfg.streamHref)}">
                            ${videoCfg.streamCtaLabel || 'Open L402 Theater'} →
                        </button>
                    ` : nothing}
                </div>

                <div class="rounded-3 overflow-hidden border bg-dark text-white p-3 mb-3">
                    <streaming-channels
                        .inori="${this.inori}"
                        .channels="${matchedChannels}"
                        .isPublic="${true}"
                        videoWidth="640"
                        videoHeight="360">
                    </streaming-channels>
                    ${videoCfg.caption ? html`
                        <div class="small text-white-50 mt-2">${videoCfg.caption}</div>
                    ` : nothing}
                </div>

                ${Array.isArray(videoCfg.highlights) && videoCfg.highlights.length ? html`
                    <div class="row row-cols-1 row-cols-md-3 g-3">
                        ${videoCfg.highlights.map((item) => html`
                            <div class="col">
                                <div class="p-3 rounded-3 bg-light border h-100">
                                    <div class="fw-semibold small mb-1">${item.label}</div>
                                    <div class="small text-secondary">${item.detail}</div>
                                </div>
                            </div>
                        `)}
                    </div>
                ` : nothing}
            </section>
        `;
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

                ${this._renderVideoProduction(page.videoProduction)}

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
