/**
 * @file flow-home-landing.js
 * @purpose Landing Flow Layout styled after "お金が入る、あなたへ。" ("Every dream begins by growing money")
 *          with Assets, Market, and Growth pillars driven strictly from externalized JSON.
 */

import { LitElement, html, nothing } from 'pkg/lit';

'use strict';

export class FlowHomeLanding extends LitElement {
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
        if (!this.inori) return nothing;
        const ui = this.inori.env.content.getUi();
        const brand = ui.brand || {};
        const home = ui.home || {};
        const pillars = home.pillars || [];
        const quickLinks = home.quickLinks || [];

        return html`
            <section class="okn-hero">
                <div class="container">
                    ${brand.logoSrc ? html`<div><img src="${brand.logoSrc}" alt="${brand.logoAlt || 'Okaneda.com'}" class="okn-hero-logo" /></div>` : nothing}
                    <div class="okn-eyebrow">${brand.campaignTag}</div>
                    <h1>${home.heroTitle}</h1>
                    <p class="lead">${home.heroSubtitle}</p>
                    <div class="d-flex flex-wrap justify-content-center gap-3">
                        <button
                            type="button"
                            class="btn btn-okn-primary px-4 py-2"
                            @click="${() => this._nav(home.primaryCta?.href || '/marketplace/catalog')}">
                            ${home.primaryCta?.label}
                        </button>
                        <button
                            type="button"
                            class="btn btn-outline-secondary px-4 py-2 rounded-3"
                            @click="${() => this._nav(home.secondaryCta?.href || '/about/investor-relation')}">
                            ${home.secondaryCta?.label}
                        </button>
                    </div>
                </div>
            </section>

            <section class="py-5">
                <div class="container">
                    <h2 class="h4 fw-semibold text-center mb-4">${home.pillarsHeading}</h2>
                    <div class="row row-cols-1 row-cols-md-3 g-4">
                        ${pillars.map((p) => html`
                            <div class="col">
                                <article class="card okn-card h-100 p-4 d-flex flex-column justify-content-between">
                                    <div>
                                        <div class="okn-pillar-icon">${p.icon}</div>
                                        <h3 class="h5 fw-semibold mb-2">${p.title}</h3>
                                        <p class="small text-secondary mb-4">${p.body}</p>
                                    </div>
                                    <div>
                                        <button
                                            type="button"
                                            class="btn btn-sm btn-outline-dark rounded-3"
                                            @click="${() => this._nav(p.href)}">
                                            ${p.ctaLabel} →
                                        </button>
                                    </div>
                                </article>
                            </div>
                        `)}
                    </div>
                </div>
            </section>

            <section class="okn-band-alt py-5">
                <div class="container">
                    <h2 class="h5 fw-semibold mb-3">${home.quickLinksHeading}</h2>
                    <div class="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3">
                        ${quickLinks.map((lnk) => html`
                            <div class="col">
                                <button
                                    type="button"
                                    class="card okn-card w-100 text-start p-3 d-flex flex-row align-items-center justify-content-between"
                                    @click="${() => this._nav(lnk.href)}">
                                    <span class="fw-medium small text-dark">${lnk.label}</span>
                                    <span class="badge badge-okn-btc">${lnk.tag}</span>
                                </button>
                            </div>
                        `)}
                    </div>
                </div>
            </section>
        `;
    }
}

customElements.define('flow-home-landing', FlowHomeLanding);
