/**
 * @file flow-catalog-grid.js
 * @purpose Grid Flow Layout for fixed-price retail, digital downloads, supplements, and COA-verified Chinese herbs.
 */

import { LitElement, html, nothing } from 'pkg/lit';
import { formatFiat, formatSats } from 'core/util/utils.js';

'use strict';

export class FlowCatalogGrid extends LitElement {
    static get properties() {
        return {
            inori: { type: Object },
            context: { type: Object }
        };
    }

    createRenderRoot() {
        return this;
    }

    _buyItem(item) {
        this.inori.btc.stageEscrowOrder(item, item.mode || 'fixed_price');
        this.dispatchEvent(new CustomEvent('open-escrow', { bubbles: true, composed: true }));
    }

    render() {
        if (!this.inori || !this.context) return nothing;
        const ui = this.inori.env.content.getUi();
        const oracle = this.inori.env.content.getOracle();
        const catalog = this.inori.env.content.getCatalog();
        const availableLots = this.context.resources?.dispensary?.availableLots || [];
        const filter = this.context.routeCfg?.categoryFilter || 'all';
        const requireCoa = Boolean(this.context.routeCfg?.requireCoa);

        const items = (catalog.items || []).filter((itm) => {
            if (filter !== 'all' && itm.category !== filter) return false;
            if (requireCoa && (!itm.coaVerified || !availableLots.includes(itm.lotId))) return false;
            return true;
        });

        return html`
            <h3 class="fw-light mb-3">${ui.sections?.catalogHeading}</h3>
            ${items.length === 0 ? html`<div class="alert alert-light border">${ui.controls?.emptyState}</div>` : html`
                <div class="row g-3">
                    ${items.map((itm) => {
                        const sats = this.inori.btc.fiatToSats(itm.fiatPrice);
                        return html`
                            <div class="col-12 col-md-6 col-lg-3">
                                <div class="card h-100 shadow-sm border-0">
                                    <div class="card-body d-flex flex-column">
                                        <span class="badge text-bg-secondary align-self-start mb-2">${itm.sku}</span>
                                        <h6 class="card-title">${itm.title}</h6>
                                        <p class="small text-muted mb-2">${itm.seller}</p>
                                        ${itm.coaVerified ? html`<span class="badge text-bg-success align-self-start mb-2">${ui.badges?.coaVerified}</span>` : nothing}
                                        <div class="mt-auto pt-2 border-top">
                                            <div class="fw-semibold">${formatSats(sats, ui.currency?.satsUnit)}</div>
                                            <div class="small text-muted mb-2">${formatFiat(itm.fiatPrice, oracle.fiatSymbol)}</div>
                                            <button
                                                class="btn btn-dark btn-sm w-100"
                                                ?disabled="${!this.context.roleDef?.canTransact}"
                                                @click="${() => this._buyItem(itm)}">
                                                ${ui.controls?.buyNow}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `;
                    })}
                </div>
            `}
        `;
    }
}

customElements.define('flow-catalog-grid', FlowCatalogGrid);
