/**
 * @file content.js
 * @purpose Single-fetch JSON loader & O(1) cached catalog/dictionary accessor.
 */

import { getSystemState, updateSystemState } from 'core/util/state.js';
import { _normalizePath } from 'core/util/utils.js';

'use strict';

let _docsByHref = new Map();
let _headerByHref = new Map();

const indexDocs = (corpDocs = {}) => {
    _docsByHref = new Map();
    for (const section of corpDocs.sections || []) {
        for (const item of section.navItems || []) {
            if (item.href) {
                _docsByHref.set(_normalizePath(item.href), item);
            }
        }
    }
};

const hydrateHeader = (corpHeader = {}) => {
    _headerByHref = new Map();
    const hydrateItem = (item) => {
        if (!item) return item;
        const normalized = item.href ? _normalizePath(item.href) : '';
        const docMatch = normalized ? _docsByHref.get(normalized) : null;
        const hydrated = docMatch
            ? { ...docMatch, ...item, label: item.label || docMatch.label }
            : { ...item };
        if (hydrated.href) {
            _headerByHref.set(_normalizePath(hydrated.href), hydrated);
        }
        if (Array.isArray(hydrated.children)) {
            hydrated.children = hydrated.children.map(hydrateItem);
        }
        return hydrated;
    };

    return {
        ...corpHeader,
        navItems: (corpHeader.navItems || []).map(hydrateItem)
    };
};

export const loadPortalJson = async (jsonUrl = './scripts/dev.json') => {
    const res = await fetch(jsonUrl);
    if (!res.ok) {
        throw new Error(`Failed to load portal config from ${jsonUrl}: ${res.status}`);
    }
    const raw = await res.json();
    indexDocs(raw.corpDocs);
    const hydratedHeader = hydrateHeader(raw.corpHeader);
    const content = { ...raw, corpHeader: hydratedHeader };
    const ds = getSystemState()._ds;
    updateSystemState({
        _ds: {
            ...ds,
            content,
            activeRole: ds.activeRole || content.roles?.defaultRole || 'buyer',
            activeRoute: ds.activeRoute || content.meta?.defaultRoute || '/global-home'
        }
    });
    return content;
};

const getContent = () => getSystemState()._ds?.content || {};

export const contentAccessor = {
    getMeta: () => getContent().meta || {},
    getUi: () => getContent().ui || {},
    getOracle: () => getContent().oracle || {},
    getRoles: () => getContent().roles || {},
    getBusinessLogic: () => getContent().businessLogic || {},
    getResources: () => getContent().companyResources || {},
    getCatalog: () => getContent().catalog || {},
    getCorpDocs: () => getContent().corpDocs || {},
    getCorpDocByHref: (href) => _docsByHref.get(_normalizePath(href)) || null,
    getCorpHeader: () => getContent().corpHeader || {},
    getHeaderByHref: (href) => _headerByHref.get(_normalizePath(href)) || null
};
