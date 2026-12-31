/**
 * @file streaming-scheduler.js
 * @purpose Placeholder stub for reused Web Portal Dev component <streaming-scheduler>.
 */

import { LitElement, html } from 'pkg/lit';

'use strict';

export class StreamingScheduler extends LitElement {
    static get properties() {
        return { inori: { type: Object } };
    }
    createRenderRoot() { return this; }
    render() {
        return html`<div class="alert alert-secondary small mb-2">&lt;streaming-scheduler&gt; — Action Scheduler Queue (Reused Web Portal Dev Component)</div>`;
    }
}

customElements.define('streaming-scheduler', StreamingScheduler);
