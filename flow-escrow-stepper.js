/**
 * @file flow-escrow-stepper.js
 * @purpose Sequential Stepper Flow Layout for Lightning HODL & 2-of-3 Multi-Sig PSBT Escrow.
 */

import { LitElement, html, nothing } from 'pkg/lit';
import { formatSats } from 'core/util/utils.js';
import 'ui/streaming-ledger.js';

'use strict';

export class FlowEscrowStepper extends LitElement {
    static get properties() {
        return {
            inori: { type: Object },
            context: { type: Object }
        };
    }

    createRenderRoot() {
        return this;
    }

    render() {
        if (!this.inori) return nothing;
        const ui = this.inori.env.content.getUi();
        const steps = this.inori.env.content.getBusinessLogic().escrowSteps || [];
        const order = this.inori.btc.activeOrder();

        return html`
            <h3 class="fw-light mb-3">${ui.sections?.escrowHeading}</h3>
            ${!order ? html`<div class="alert alert-light border">${ui.controls?.emptyState}</div>` : html`
                <div class="card shadow-sm border-0 mb-4">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <h5 class="fw-normal mb-0">${order.item?.title}</h5>
                                <span class="small text-muted">${order.orderId} · ${order.rail}</span>
                            </div>
                            <div class="fs-5 fw-semibold">
                                ${formatSats(order.sats, ui.currency?.satsUnit)}
                            </div>
                        </div>

                        <div class="row g-2 mb-4">
                            ${steps.map((step, idx) => html`
                                <div class="col-12 col-md-3">
                                    <div class="p-2 rounded-2 border text-center small ${idx <= order.stepIndex ? 'bg-dark text-white' : 'bg-light text-muted'}">
                                        ${step.label}
                                    </div>
                                </div>
                            `)}
                        </div>

                        ${order.stepIndex < steps.length - 1 ? html`
                            <button
                                class="btn btn-primary btn-sm"
                                @click="${() => { this.inori.btc.advanceEscrowOrder(); this.requestUpdate(); }}">
                                ${order.rail === 'onchain_psbt_2of3' ? ui.controls?.coSignPsbt : ui.controls?.releaseHodl}
                            </button>
                        ` : nothing}
                    </div>
                </div>
            `}
            <streaming-ledger .inori="${this.inori}"></streaming-ledger>
        `;
    }
}

customElements.define('flow-escrow-stepper', FlowEscrowStepper);
