/**
 * @file flow-clinic-workspace.js
 * @purpose Master-Detail Clinical Flow Layout pairing <streaming-scheduler> & <streaming-calendar>
 *          with Chiropractic, Acupuncture, and Chinese Herb / Supplement regimen bundling.
 */

import { LitElement, html, nothing } from 'pkg/lit';
import { formatFiat, formatSats } from 'core/util/utils.js';
import 'ui/streaming-scheduler.js';
import 'ui/streaming-calendar.js';

'use strict';

export class FlowClinicWorkspace extends LitElement {
    static get properties() {
        return {
            inori: { type: Object },
            context: { type: Object },
            _selectedPracId: { state: true },
            _selectedSlot: { state: true }
        };
    }

    constructor() {
        super();
        this._selectedPracId = '';
        this._selectedSlot = '';
    }

    createRenderRoot() {
        return this;
    }

    _bookAndBundle(prac, bundleItems) {
        const slot = this._selectedSlot || prac.slots?.[0] || '';
        const bundleFiat = bundleItems.reduce((sum, item) => sum + Number(item.fiatPrice || 0), Number(prac.sessionFiat || 0));

        const sched = this.inori.tenant.scheduler();
        this.inori.tenant.scheduler({
            bookings: [...sched.bookings, { practitionerId: prac.id, slot, sats: this.inori.btc.fiatToSats(prac.sessionFiat) }],
            refills: [
                ...sched.refills,
                ...bundleItems.filter((i) => i.refillIntervalDays).map((i) => ({
                    sku: i.sku,
                    everyDays: i.refillIntervalDays,
                    sats: this.inori.btc.fiatToSats(i.fiatPrice)
                }))
            ]
        });

        this.inori.btc.stageEscrowOrder({
            id: `clinic_${prac.id}_${Date.now().toString(36)}`,
            title: `${prac.name} (${slot}) + ${bundleItems.length} Regimen Items`,
            category: 'wellness_consumable',
            fiatPrice: bundleFiat,
            seller: prac.name
        }, 'scheduled_consult');

        this.dispatchEvent(new CustomEvent('open-escrow', { bubbles: true, composed: true }));
    }

    render() {
        if (!this.inori || !this.context) return nothing;
        const ui = this.inori.env.content.getUi();
        const oracle = this.inori.env.content.getOracle();
        const catalog = this.inori.env.content.getCatalog();
        const practitioners = catalog.practitioners || [];
        const prac = practitioners.find((p) => p.id === this._selectedPracId) || practitioners[0];
        if (!prac) return nothing;

        const bundleItems = (catalog.items || []).filter((itm) => prac.recommendedSkus?.includes(itm.sku));
        const sessionSats = this.inori.btc.fiatToSats(prac.sessionFiat);

        return html`
            <h3 class="fw-light mb-2">${ui.sections?.clinicHeading}</h3>
            <p class="small text-secondary mb-4">${ui.disclaimers?.herbal}</p>

            <div class="row g-4">
                <div class="col-12 col-lg-4">
                    <div class="list-group shadow-sm">
                        ${practitioners.map((p) => html`
                            <button
                                type="button"
                                class="list-group-item list-group-item-action ${p.id === prac.id ? 'active' : ''}"
                                @click="${() => { this._selectedPracId = p.id; this._selectedSlot = p.slots?.[0] || ''; }}">
                                <div class="fw-semibold">${p.name}</div>
                                <div class="small opacity-75">${p.specialty}</div>
                                <span class="badge text-bg-light mt-1">${p.credentialId}</span>
                            </button>
                        `)}
                    </div>
                </div>

                <div class="col-12 col-lg-8">
                    <div class="card shadow-sm border-0 mb-3">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <h5 class="fw-normal mb-1">${prac.name}</h5>
                                    <p class="small text-secondary mb-0">${prac.durationMinutes} min · ${prac.credentialId}</p>
                                </div>
                                <div class="text-end">
                                    <div class="fw-semibold">${formatSats(sessionSats, ui.currency?.satsUnit)}</div>
                                    <div class="small text-muted">${formatFiat(prac.sessionFiat, oracle.fiatSymbol)}</div>
                                </div>
                            </div>

                            <div class="d-flex flex-wrap gap-2 mb-3">
                                ${(prac.slots || []).map((slot) => html`
                                    <button
                                        type="button"
                                        class="btn btn-sm ${(this._selectedSlot || prac.slots[0]) === slot ? 'btn-primary' : 'btn-outline-secondary'}"
                                        @click="${() => { this._selectedSlot = slot; }}">
                                        ${slot}
                                    </button>
                                `)}
                            </div>

                            <div class="border-top pt-3 mb-3">
                                <ul class="list-unstyled small mb-0">
                                    ${bundleItems.map((itm) => html`
                                        <li class="d-flex justify-content-between py-1">
                                            <span>${itm.title} (${itm.lotId})</span>
                                            <span class="fw-semibold">${formatSats(this.inori.btc.fiatToSats(itm.fiatPrice), ui.currency?.satsUnit)}</span>
                                        </li>
                                    `)}
                                </ul>
                            </div>

                            <div class="d-flex flex-wrap gap-2">
                                <button
                                    class="btn btn-outline-dark btn-sm"
                                    ?disabled="${!this.context.roleDef?.canTransact}"
                                    @click="${() => this._bookAndBundle(prac, [])}">
                                    ${ui.controls?.bookSlot}
                                </button>
                                <button
                                    class="btn btn-success btn-sm"
                                    ?disabled="${!this.context.roleDef?.canTransact}"
                                    @click="${() => this._bookAndBundle(prac, bundleItems)}">
                                    ${ui.controls?.prescribeBundle}
                                </button>
                            </div>
                        </div>
                    </div>

                    <streaming-calendar .inori="${this.inori}"></streaming-calendar>
                    <streaming-scheduler .inori="${this.inori}"></streaming-scheduler>
                </div>
            </div>
        `;
    }
}

customElements.define('flow-clinic-workspace', FlowClinicWorkspace);
