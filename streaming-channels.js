/**
 * @file streaming-channels.js
 * @purpose Placeholder stub for reused Web Portal Dev component <streaming-channels>.
 */

import { LitElement, html } from 'pkg/lit';

'use strict';

export class StreamingChannels extends LitElement {
    static get properties() {
        return { inori: { type: Object } };
    }
    createRenderRoot() { return this; }
    render() {
        return html`<div class="alert alert-secondary small mb-2">&lt;streaming-channels&gt; — Live / VOD Streaming Channels (Reused Web Portal Dev Component)</div>`;
    }
}

customElements.define('streaming-channels', StreamingChannels);
