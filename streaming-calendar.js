/**
 * @file streaming-calendar.js
 * @purpose Placeholder stub for reused Web Portal Dev component <streaming-calendar>.
 */

import { LitElement, html } from 'pkg/lit';

'use strict';

export class StreamingCalendar extends LitElement {
    static get properties() {
        return { inori: { type: Object } };
    }
    createRenderRoot() { return this; }
    render() {
        return html`<div class="alert alert-secondary small mb-2">&lt;streaming-calendar&gt; — Action Scheduler Calendar (Reused Web Portal Dev Component)</div>`;
    }
}

customElements.define('streaming-calendar', StreamingCalendar);
