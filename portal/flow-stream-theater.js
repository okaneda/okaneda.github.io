/**
 * @file flow-stream-theater.js
 * @purpose Widescreen L402 / WebLN metered video theater deducting Satoshis per minute alongside <streaming-channels>.
 */

import { LitElement, html, nothing } from 'pkg/lit';
import { formatSats } from 'core/util/utils.js';
import 'ui/streaming-channels.js';

'use strict';

export class FlowStreamTheater extends LitElement {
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
        if (!this.inori || !this.context) return nothing;
        const ui = this.inori.env.content.getUi();
        const streams = this.inori.env.content.getCatalog().streams || [];
        const meters = this.inori.btc.streamMeters() || {};

        return html`
            <h3 class="fw-light mb-3">${ui.sections?.streamHeading}</h3>
            <streaming-channels .inori="${this.inori}"></streaming-channels>
            <div class="row g-3 mt-2">
                ${streams.map((stm) => {
                    const meter = meters[stm.id] || { minutesWatched: 0, satsSpent: 0 };
                    return html`
                        <div class="col-12 col-md-6">
                            <div class="card shadow-sm border-0">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-start mb-2">
                                        <h6 class="mb-0">${stm.title}</h6>
                                        <span class="badge ${stm.isLive ? 'text-bg-danger' : 'text-bg-secondary'}">
                                            ${stm.isLive ? 'LIVE' : 'VOD'}
                                        </span>
                                    </div>
                                    <div class="small text-muted mb-2">
                                        ${stm.creator} · ${stm.satsPerMinute} ${ui.currency?.perMinuteUnit}
                                    </div>
                                    <div class="small mb-3">
                                        Watched: ${meter.minutesWatched} min · Spent: ${formatSats(meter.satsSpent, ui.currency?.satsUnit)}
                                    </div>
                                    <button
                                        class="btn btn-primary btn-sm"
                                        ?disabled="${!this.context.roleDef?.canTransact}"
                                        @click="${() => { this.inori.btc.tickL402StreamMeter(stm, 1); this.requestUpdate(); }}">
                                        ${ui.controls?.startStream} (+1 min)
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                })}
            </div>
        `;
    }
}

customElements.define('flow-stream-theater', FlowStreamTheater);
