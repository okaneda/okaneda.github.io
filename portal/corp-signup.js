/**
 * @file corp-signup.js
 * @purpose Placeholder stub for reused Web Portal Dev component <corp-signup>.
 */

import { LitElement, html } from 'pkg/lit';

'use strict';

export class CorpSignup extends LitElement {
    static get properties() {
        return { inori: { type: Object } };
    }
    createRenderRoot() { return this; }
    render() {
        return html`<div class="alert alert-secondary small mb-2">&lt;corp-signup&gt; — Practitioner Credential & Storefront Onboarding (Reused Web Portal Dev Component)</div>`;
    }
}

customElements.define('corp-signup', CorpSignup);
