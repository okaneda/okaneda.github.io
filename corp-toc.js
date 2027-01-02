/**
 * @file corp-toc.js
 * @purpose Reusable Light-DOM Lit Table of Contents component ("On this page")
 *          for scrolling smoothly to headings inside <corp-markdown>.
 */

import { LitElement, html, nothing } from 'pkg/lit';

'use strict';

export class CorpToc extends LitElement {
    static get properties() {
        return {
            heading: { type: String },
            headings: { type: Array }
        };
    }

    constructor() {
        super();
        this.heading = 'On this page';
        this.headings = [];
    }

    createRenderRoot() {
        return this;
    }

    _scrollTo(e, id) {
        e.preventDefault();
        const target = document.getElementById(id);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    render() {
        if (!Array.isArray(this.headings) || !this.headings.length) return nothing;

        return html`
            <aside class="okn-toc-rail">
                <div class="okn-toc-title">${this.heading}</div>
                <nav class="nav flex-column gap-1">
                    ${this.headings.map((h) => html`
                        <a
                            href="#${h.id}"
                            class="okn-toc-link ${h.level === 3 ? 'okn-toc-sub' : ''}"
                            @click="${(e) => this._scrollTo(e, h.id)}">
                            ${h.text}
                        </a>
                    `)}
                </nav>
            </aside>
        `;
    }
}

customElements.define('corp-toc', CorpToc);
