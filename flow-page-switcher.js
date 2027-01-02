/**
 * @file flow-page-switcher.js
 * @purpose Role x Business-Logic x Company-Resource page switcher mounting flow-*
 *          and reused corp-* / streaming-* components without hardcoded values.
 */

import { LitElement, html, nothing } from 'pkg/lit';
import 'ui/flow-home-landing.js';
import 'ui/flow-editorial-page.js';
import 'ui/flow-docs-viewer.js';
import 'ui/flow-catalog-grid.js';
import 'ui/flow-auction-stage.js';
import 'ui/flow-escrow-stepper.js';
import 'ui/flow-clinic-workspace.js';
import 'ui/flow-stream-theater.js';
import 'ui/corp-signup.js';
import 'ui/streaming-ledger.js';

'use strict';

export class FlowPageSwitcher extends LitElement {
    static get properties() {
        return {
            inori: { type: Object },
            href: { type: String },
            _tick: { state: true }
        };
    }

    constructor() {
        super();
        this.inori = null;
        this.href = '';
        this._tick = 0;
        this._onState = () => { this._tick += 1; };
    }

    createRenderRoot() {
        return this;
    }

    connectedCallback() {
        super.connectedCallback();
        window.addEventListener('okaneda-state-change', this._onState);
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        window.removeEventListener('okaneda-state-change', this._onState);
    }

    _navigate(href) {
        this.dispatchEvent(new CustomEvent('corp-nav', {
            detail: { href },
            bubbles: true,
            composed: true
        }));
    }

    _renderControlBar(ctx, ui, rolesCfg) {
        const roleEntries = Object.entries(rolesCfg.definitions || {});
        const lnd = ctx.resources.lightningNode || {};
        const cdn = ctx.resources.streamCdn || {};

        return html`
            <div class="container pt-3">
                <section class="okn-control-bar mb-3">
                    <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
                        <div class="d-flex align-items-center gap-2">
                            <label class="small fw-semibold text-secondary mb-0">
                                ${ui.controls?.roleSelectorLabel}
                            </label>
                            <select
                                class="form-select form-select-sm w-auto"
                                .value="${ctx.roleKey}"
                                @change="${(e) => this.inori.acl.setRole(e.target.value)}">
                                ${roleEntries.map(([key, def]) => html`
                                    <option value="${key}" ?selected="${key === ctx.roleKey}">${def.label}</option>
                                `)}
                            </select>
                        </div>

                        <div class="d-flex flex-wrap align-items-center gap-2 small">
                            <span class="text-secondary fw-semibold">${ui.controls?.resourceStatusLabel}:</span>
                            <button
                                type="button"
                                class="btn btn-sm ${ctx.resourceFlags.lndOnline ? 'btn-outline-success' : 'btn-outline-warning'}"
                                @click="${() => this.inori.acl.toggleResource('lightningNode', 'online', !lnd.online)}">
                                ${lnd.label}: ${ctx.resourceFlags.lndOnline ? ui.badges?.hodlActive : ui.badges?.fallbackOnchain}
                            </button>
                            <button
                                type="button"
                                class="btn btn-sm ${ctx.resourceFlags.liveCdnAvailable ? 'btn-outline-primary' : 'btn-outline-secondary'}"
                                @click="${() => this.inori.acl.toggleResource('streamCdn', 'webrtcTurnOnline', !cdn.webrtcTurnOnline)}">
                                ${cdn.label}: ${ctx.resourceFlags.liveCdnAvailable ? 'WebRTC/L402 Ready' : ui.badges?.cdnDegraded}
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        `;
    }

    _renderActiveFlow(ctx, ui) {
        switch (ctx.flow) {
            case 'home':
                return html`
                    <flow-home-landing
                        .inori="${this.inori}"
                        .context="${ctx}">
                    </flow-home-landing>
                `;
            case 'editorial':
                return html`
                    <flow-editorial-page
                        .inori="${this.inori}"
                        .context="${ctx}">
                    </flow-editorial-page>
                `;
            case 'docs':
                return html`
                    <flow-docs-viewer
                        .inori="${this.inori}"
                        .context="${ctx}">
                    </flow-docs-viewer>
                `;
            case 'catalog':
                return html`
                    <div class="container py-3">
                        <flow-catalog-grid
                            .inori="${this.inori}"
                            .context="${ctx}"
                            @open-escrow="${() => this._navigate('/marketplace/escrow')}">
                        </flow-catalog-grid>
                    </div>
                `;
            case 'auctions':
                return html`
                    <div class="container py-3">
                        <flow-auction-stage
                            .inori="${this.inori}"
                            .context="${ctx}"
                            @open-stream="${() => this._navigate('/marketplace/streams')}">
                        </flow-auction-stage>
                    </div>
                `;
            case 'clinic':
                return html`
                    <div class="container py-3">
                        <flow-clinic-workspace
                            .inori="${this.inori}"
                            .context="${ctx}"
                            @open-escrow="${() => this._navigate('/marketplace/escrow')}">
                        </flow-clinic-workspace>
                    </div>
                `;
            case 'credential-gate':
                return html`
                    <div class="container py-3">
                        <div class="card okn-card border-warning p-4">
                            <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
                                <div>
                                    <h4 class="fw-semibold mb-1">${ctx.roleDef.label}</h4>
                                    <p class="text-secondary small mb-0">${ui.disclaimers?.herbal}</p>
                                </div>
                                <button
                                    class="btn btn-okn-btc btn-sm"
                                    @click="${() => this.inori.acl.verifyCredential(true)}">
                                    ${ui.controls?.verifyCredential}
                                </button>
                            </div>
                            <corp-signup .inori="${this.inori}"></corp-signup>
                        </div>
                    </div>
                `;
            case 'streams':
            case 'streams-preview':
                return html`
                    <div class="container py-3">
                        <flow-stream-theater
                            .inori="${this.inori}"
                            .context="${ctx}">
                        </flow-stream-theater>
                    </div>
                `;
            case 'escrow':
                return html`
                    <div class="container py-3">
                        <flow-escrow-stepper
                            .inori="${this.inori}"
                            .context="${ctx}">
                        </flow-escrow-stepper>
                    </div>
                `;
            case 'ledger':
                return html`
                    <div class="container py-3">
                        <streaming-ledger .inori="${this.inori}"></streaming-ledger>
                    </div>
                `;
            default:
                return html`<div class="container py-3"><p class="text-muted">${ui.controls?.emptyState}</p></div>`;
        }
    }

    render() {
        if (!this.inori) return nothing;
        const ui = this.inori.env.content.getUi();
        const rolesCfg = this.inori.env.content.getRoles();
        const ctx = this.inori.acl.resolveContext(this.href);

        return html`
            ${!['home', 'docs', 'editorial'].includes(ctx.flow) ? this._renderControlBar(ctx, ui, rolesCfg) : nothing}
            ${this._renderActiveFlow(ctx, ui)}
        `;
    }
}

customElements.define('flow-page-switcher', FlowPageSwitcher);
