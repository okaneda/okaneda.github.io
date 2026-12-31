/**
 * @file flow-auction-stage.js
 * @purpose Split-Pane Flow Layout for eBay-Style Timed/Live Auctions & Lightning HODL Bid Bonds.
 */

import { LitElement, html, nothing } from 'pkg/lit';
import { formatFiat, formatSats } from 'core/util/utils.js';
import 'ui/streaming-channels.js';

'use strict';

export class FlowAuctionStage extends LitElement {
    static get properties() {
        return {
            inori: { type: Object },
            context: { type: Object }
        };
    }

    createRenderRoot() {
        return this;
    }

    _placeBid(auc) {
        const nextBid = Number(auc.currentBidFiat || 0) + Number(auc.minIncrementFiat || 50);
        this.inori.btc.lockAuctionHodlBond(auc, nextBid);
        this.requestUpdate();
    }

    render() {
        if (!this.inori || !this.context) return nothing;
        const ui = this.inori.env.content.getUi();
        const oracle = this.inori.env.content.getOracle();
        const auctions = this.inori.env.content.getCatalog().auctions || [];
        const bonds = this.inori.btc.bidBonds() || {};

        return html`
            <h3 class="fw-light mb-3">${ui.sections?.auctionHeading}</h3>
            <div class="row g-4">
                <div class="col-12 col-lg-5">
                    <streaming-channels .inori="${this.inori}"></streaming-channels>
                    <button
                        class="btn btn-outline-primary btn-sm mt-2"
                        @click="${() => this.dispatchEvent(new CustomEvent('open-stream', { bubbles: true, composed: true }))}">
                        ${ui.controls?.startStream}
                    </button>
                </div>
                <div class="col-12 col-lg-7">
                    ${auctions.map((auc) => {
                        const sats = this.inori.btc.fiatToSats(auc.currentBidFiat);
                        const bond = bonds[auc.id];
                        return html`
                            <div class="card shadow-sm border-0 mb-3">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-start mb-2">
                                        <h5 class="fw-normal mb-0">${auc.title}</h5>
                                        <span class="badge ${auc.reserveMet ? 'text-bg-success' : 'text-bg-warning'}">
                                            ${auc.reserveMet ? 'Reserve Met' : 'Reserve Not Met'}
                                        </span>
                                    </div>
                                    <div class="small text-muted mb-2">Bids: ${auc.bidCount} · Ends: ${auc.endsAtIso}</div>
                                    <div class="fw-semibold mb-2">
                                        ${formatSats(sats, ui.currency?.satsUnit)} (${formatFiat(auc.currentBidFiat, oracle.fiatSymbol)})
                                    </div>
                                    ${bond ? html`
                                        <div class="alert alert-success py-1 px-2 small mb-2">
                                            HODL Bond Locked: ${formatSats(bond.bondSats, ui.currency?.satsUnit)} for ${formatFiat(bond.bidFiat, oracle.fiatSymbol)}
                                        </div>
                                    ` : nothing}
                                    <button
                                        class="btn btn-primary btn-sm"
                                        ?disabled="${!this.context.roleDef?.canTransact}"
                                        @click="${() => this._placeBid(auc)}">
                                        ${ui.controls?.placeBid} (+${formatFiat(auc.minIncrementFiat, oracle.fiatSymbol)})
                                    </button>
                                </div>
                            </div>
                        `;
                    })}
                </div>
            </div>
        `;
    }
}

customElements.define('flow-auction-stage', FlowAuctionStage);
