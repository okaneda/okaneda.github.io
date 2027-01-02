/**
 * @file flow-marketplace-hub.js
 * @purpose Unified eBay-Style Marketplace & Auction Hub combining Fixed-Price ("Buy It Now"),
 *          COA-Verified Herbs/Supplements, and Timed/Live Auctions with Lightning HODL Bid Bonds.
 */

import { LitElement, html, nothing } from 'pkg/lit';
import 'ui/flow-catalog-grid.js';
import 'ui/flow-auction-stage.js';

'use strict';

export class FlowMarketplaceHub extends LitElement {
    static get properties() {
        return {
            inori: { type: Object },
            context: { type: Object },
            _activeTab: { state: true }
        };
    }

    constructor() {
        super();
        this.inori = null;
        this.context = null;
        this._activeTab = '';
    }

    createRenderRoot() {
        return this;
    }

    willUpdate(changed) {
        if (changed.has('context') && this.context?.routeCfg) {
            const nextDefault = this.context.routeCfg.defaultTab || 'all';
            this._activeTab = nextDefault;
        }
    }

    _resolveTabContext(tabKey) {
        if (!this.context) return this.context;
        if (tabKey === 'herbs') {
            return {
                ...this.context,
                routeRule: { categoryFilter: 'wellness_consumable', requireCoa: true }
            };
        }
        if (tabKey === 'buy_now') {
            return {
                ...this.context,
                routeRule: { categoryFilter: 'all', requireCoa: false }
            };
        }
        return {
            ...this.context,
            routeRule: this.context.routeRule || { categoryFilter: 'all' }
        };
    }

    render() {
        if (!this.inori || !this.context) return nothing;
        const ui = this.inori.env.content.getUi();
        const tabs = ui.marketplaceTabs || [
            { id: 'all', label: 'All Listings (eBay-Style)' },
            { id: 'buy_now', label: 'Buy It Now (Fixed Price)' },
            { id: 'auctions', label: 'Timed & Live Auctions' },
            { id: 'herbs', label: 'Supplements & Chinese Herbs' }
        ];
        const currentTab = this._activeTab || this.context.routeCfg?.defaultTab || 'all';
        const catalogCtx = this._resolveTabContext(currentTab);

        return html`
            <div class="mb-4">
                <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
                    <div>
                        <span class="okn-eyebrow mb-2">${ui.sections?.marketplaceHubEyebrow || 'Unified eBay-Style Bitcoin Marketplace'}</span>
                        <h2 class="h4 fw-bold mb-0">${ui.sections?.marketplaceHubHeading || 'Marketplace & Dynamic Auctions'}</h2>
                    </div>
                    <div class="btn-group btn-group-sm flex-wrap" role="group" aria-label="Marketplace Mode">
                        ${tabs.map((tab) => html`
                            <button
                                type="button"
                                class="btn ${currentTab === tab.id ? 'btn-okn-primary' : 'btn-outline-secondary'}"
                                @click="${() => { this._activeTab = tab.id; }}">
                                ${tab.label}
                            </button>
                        `)}
                    </div>
                </div>
            </div>

            ${currentTab === 'all' || currentTab === 'buy_now' || currentTab === 'herbs' ? html`
                <div class="mb-5">
                    <flow-catalog-grid
                        .inori="${this.inori}"
                        .context="${catalogCtx}">
                    </flow-catalog-grid>
                </div>
            ` : nothing}

            ${currentTab === 'all' || currentTab === 'auctions' ? html`
                <div class="pt-2 ${currentTab === 'all' ? 'border-top mt-4 pt-4' : ''}">
                    <flow-auction-stage
                        .inori="${this.inori}"
                        .context="${this.context}">
                    </flow-auction-stage>
                </div>
            ` : nothing}
        `;
    }
}

customElements.define('flow-marketplace-hub', FlowMarketplaceHub);
