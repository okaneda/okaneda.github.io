/**
 * @file streaming-ledger.js
 * @purpose Placeholder stub for reused Web Portal Dev component <streaming-ledger>.
 */

import { LitElement, html } from 'pkg/lit';

'use strict';

export class StreamingLedger extends LitElement {
    static get properties() {
        return { inori: { type: Object } };
    }
    createRenderRoot() { return this; }
    render() {
        return html`<div class="alert alert-secondary small mb-2">&lt;streaming-ledger&gt; — Satoshi Settlement Ledger (Reused Web Portal Dev Component)</div>`;
    }
}

customElements.define('streaming-ledger', StreamingLedger);
