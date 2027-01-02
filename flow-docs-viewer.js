/**
 * @file flow-docs-viewer.js
 * @purpose Documentation & Policy Flow Layout mounting a live-filterable sidebar,
 *          reusable <corp-markdown> content, and <corp-toc> rail from corpDocs JSON.
 */

import { LitElement, html, nothing } from 'pkg/lit';
import { _normalizePath } from 'core/util/utils.js';
import 'ui/corp-markdown.js';
import 'ui/corp-toc.js';

'use strict';

export class FlowDocsViewer extends LitElement {
    static get properties() {
        return {
            inori: { type: Object },
            context: { type: Object },
            _headings: { state: true },
            _filterQuery: { state: true }
        };
    }

    constructor() {
        super();
        this.inori = null;
        this.context = null;
        this._headings = [];
        this._filterQuery = '';
    }

    createRenderRoot() {
        return this;
    }

    _nav(href) {
        this.dispatchEvent(new CustomEvent('corp-nav', {
            detail: { href },
            bubbles: true,
            composed: true
        }));
    }

    _resolveActiveDoc(corpDocs, href) {
        const normalized = _normalizePath(href);
        const allItems = [];
        for (const sec of corpDocs.sections || []) {
            for (const item of sec.navItems || []) {
                if (item.mdSrc) allItems.push({ ...item, sectionTitle: sec.title });
            }
        }

        const direct = allItems.find((i) => _normalizePath(i.href) === normalized);
        if (direct) return { doc: direct, allItems };

        const aliasMap = {
            '/about/privacy-policy': '/sign-up/privacy-policy',
            '/about/term-of-use': '/sign-up/term-of-use',
            '/about/disclaimer': '/sign-up/disclaimer',
            '/docs': '/docs/architecture'
        };
        const mappedHref = aliasMap[normalized];
        if (mappedHref) {
            const matched = allItems.find((i) => _normalizePath(i.href) === mappedHref);
            if (matched) return { doc: matched, allItems };
        }

        return {
            doc: allItems.find((i) => i.defaultOpen) || allItems[0] || null,
            allItems
        };
    }

    _onMarkdownLoaded(e) {
        this._headings = e.detail?.headings || [];
    }

    _filterSections(sections = []) {
        const q = String(this._filterQuery || '').trim().toLowerCase();
        const filtered = [];
        for (const sec of sections) {
            const mdItems = (sec.navItems || []).filter((i) => i.mdSrc);
            if (!mdItems.length) continue;
            const matches = !q
                ? mdItems
                : mdItems.filter((item) => {
                    const hay = `${item.label || ''} ${sec.title || ''} ${item.href || ''}`.toLowerCase();
                    return hay.includes(q);
                });
            if (matches.length) {
                filtered.push({ ...sec, mdItems: matches });
            }
        }
        return filtered;
    }

    render() {
        if (!this.inori || !this.context) return nothing;
        const ui = this.inori.env.content.getUi();
        const controls = ui.controls || {};
        const corpDocs = this.inori.env.content.getCorpDocs() || {};
        const { doc } = this._resolveActiveDoc(corpDocs, this.context.href);
        if (!doc) return nothing;

        const filteredSections = this._filterSections(corpDocs.sections || []);
        const editUrl = corpDocs.editBaseUrl && doc.mdSrc
            ? `${corpDocs.editBaseUrl.replace(/\/+$/, '')}/${doc.mdSrc.replace(/^\/+/, '')}`
            : '';

        return html`
            <div class="container py-4">
                <div class="row g-4 align-items-start">
                    <!-- Left Sidebar: Live-Filterable Modular Markdown Navigation -->
                    <div class="col-12 col-lg-3">
                        <aside class="okn-docs-sidebar">
                            <div class="okn-docs-filter mb-3">
                                <div class="input-group input-group-sm">
                                    <input
                                        type="search"
                                        class="form-control"
                                        placeholder="${controls.docsFilterPlaceholder || 'Filter docs & policies...'}"
                                        aria-label="${controls.docsFilterPlaceholder || 'Filter docs & policies...'}"
                                        .value="${this._filterQuery}"
                                        @input="${(e) => { this._filterQuery = e.target.value; }}" />
                                    ${this._filterQuery ? html`
                                        <button
                                            type="button"
                                            class="btn btn-outline-secondary"
                                            title="${controls.docsFilterClear || 'Clear filter'}"
                                            @click="${() => { this._filterQuery = ''; }}">
                                            ×
                                        </button>
                                    ` : nothing}
                                </div>
                            </div>

                            ${!filteredSections.length ? html`
                                <p class="small text-muted px-2 mb-0">
                                    ${controls.docsFilterEmpty || 'No matching documents.'}
                                </p>
                            ` : filteredSections.map((sec) => html`
                                <div class="mb-3">
                                    <div class="okn-docs-section-title">${sec.title}</div>
                                    <div class="nav flex-column gap-1">
                                        ${sec.mdItems.map((item) => {
                                            const isActive = _normalizePath(item.href) === _normalizePath(doc.href);
                                            return html`
                                                <a
                                                    href="#${item.href}"
                                                    class="okn-docs-link ${isActive ? 'active' : ''}"
                                                    @click="${(e) => { e.preventDefault(); this._nav(item.href); }}">
                                                    ${item.label}
                                                </a>
                                            `;
                                        })}
                                    </div>
                                </div>
                            `)}
                        </aside>
                    </div>

                    <!-- Center Pane: Rendered Markdown Document -->
                    <div class="col-12 col-lg-6">
                        <div class="card okn-card p-4 p-md-5">
                            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
                                <span class="okn-eyebrow mb-0">${doc.sectionTitle || 'Documentation'}</span>
                                ${editUrl ? html`
                                    <a
                                        href="${editUrl}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        class="small text-secondary text-decoration-none">
                                        ${corpDocs.editLabel || '[edit]'}
                                    </a>
                                ` : nothing}
                            </div>

                            <corp-markdown
                                .src="${doc.mdSrc}"
                                @markdown-loaded="${this._onMarkdownLoaded}">
                            </corp-markdown>
                        </div>
                    </div>

                    <!-- Right Rail: Table of Contents -->
                    <div class="col-12 col-lg-3 d-none d-lg-block">
                        <corp-toc
                            .heading="${corpDocs.tocHeading || 'On this page'}"
                            .headings="${this._headings}">
                        </corp-toc>
                    </div>
                </div>
            </div>
        `;
    }
}

customElements.define('flow-docs-viewer', FlowDocsViewer);
