/**
 * @file corp-markdown.js
 * @purpose Reusable Light-DOM Lit component that fetches, sanitizes, and renders
 *          external Markdown files with heading IDs for Table of Contents linking.
 */

import { LitElement, html, nothing } from 'pkg/lit';
import { marked } from 'pkg/marked';
import DOMPurify from 'pkg/dompurify';

'use strict';

const _mdCache = new Map();

const _slugify = (text = '') =>
    String(text)
        .toLowerCase()
        .trim()
        .replace(/<[^>]+>/g, '')
        .replace(/[^\w\u3000-\u303f\u3040-\u309f\u30a0-\u30ff\uff00-\uff9f\u4e00-\u9faf\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-') || 'section';

export class CorpMarkdown extends LitElement {
    static get properties() {
        return {
            src: { type: String },
            content: { type: String },
            _html: { state: true },
            _loading: { state: true },
            _error: { state: true }
        };
    }

    constructor() {
        super();
        this.src = '';
        this.content = '';
        this._html = '';
        this._loading = false;
        this._error = '';
    }

    createRenderRoot() {
        return this;
    }

    updated(changed) {
        if (changed.has('src') || changed.has('content')) {
            this._loadAndRender();
        }
    }

    async _loadAndRender() {
        if (this.content) {
            this._renderMarkdown(this.content);
            return;
        }
        if (!this.src) {
            this._html = '';
            return;
        }

        const cleanSrc = this.src.replace(/^\/+/, '');
        if (_mdCache.has(cleanSrc)) {
            this._renderMarkdown(_mdCache.get(cleanSrc));
            return;
        }

        this._loading = true;
        this._error = '';
        try {
            const res = await fetch(`./${cleanSrc}`);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const raw = await res.text();
            _mdCache.set(cleanSrc, raw);
            this._renderMarkdown(raw);
        } catch (err) {
            this._error = `Unable to load document (${cleanSrc}): ${err.message}`;
            this._html = '';
        } finally {
            this._loading = false;
        }
    }

    _renderMarkdown(raw = '') {
        const parsedHtml = marked.parse(raw, { breaks: false, gfm: true });
        const safeHtml = DOMPurify.sanitize(parsedHtml);

        const tpl = document.createElement('template');
        tpl.innerHTML = safeHtml;

        const headings = [];
        const usedIds = new Set();
        tpl.content.querySelectorAll('h1, h2, h3').forEach((el) => {
            const text = el.textContent.trim();
            let id = _slugify(text);
            let n = 2;
            while (usedIds.has(id)) {
                id = `${_slugify(text)}-${n++}`;
            }
            usedIds.add(id);
            el.id = id;
            if (el.tagName === 'H2' || el.tagName === 'H3') {
                headings.push({
                    id,
                    text,
                    level: Number(el.tagName.slice(1))
                });
            }
        });

        this._html = tpl.innerHTML;
        this.dispatchEvent(new CustomEvent('markdown-loaded', {
            detail: { headings, src: this.src },
            bubbles: true,
            composed: true
        }));
    }

    render() {
        if (this._loading) {
            return html`<div class="py-4 text-secondary small">Loading document...</div>`;
        }
        if (this._error) {
            return html`<div class="alert alert-warning small">${this._error}</div>`;
        }
        if (!this._html) return nothing;

        return html`<article class="okn-markdown" .innerHTML="${this._html}"></article>`;
    }
}

customElements.define('corp-markdown', CorpMarkdown);
