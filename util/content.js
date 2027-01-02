/**
 * @file content.js
 * @purpose Single-fetch JSON loader, O(1) cached catalog/dictionary accessor,
 *          and externalized i18n locale overlay.
 */

import { getSystemState, updateSystemState } from 'core/util/state.js';
import { _normalizePath } from 'core/util/utils.js';

'use strict';

let _docsByHref = new Map();
let _headerByHref = new Map();

const isPlainObject = (val) => Boolean(val) && typeof val === 'object' && !Array.isArray(val);

const deepMerge = (base, override) => {
    if (!isPlainObject(base) || !isPlainObject(override)) {
        return override !== undefined ? override : base;
    }
    const out = { ...base };
    for (const [key, val] of Object.entries(override)) {
        if (isPlainObject(val) && isPlainObject(base[key])) {
            out[key] = deepMerge(base[key], val);
        } else if (val !== undefined) {
            out[key] = val;
        }
    }
    return out;
};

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
    const defaultLang = content.meta?.defaultLang || 'en';
    updateSystemState({
        _ds: {
            ...ds,
            content,
            activeLang: ds.activeLang || defaultLang,
            activeRole: ds.activeRole || content.roles?.defaultRole || 'buyer',
            activeRoute: ds.activeRoute || content.meta?.defaultRoute || '/home'
        }
    });
    return content;
};

const getContent = () => getSystemState()._ds?.content || {};

export const getActiveLang = () => {
    const ds = getSystemState()._ds;
    return ds?.activeLang || ds?.content?.meta?.defaultLang || 'en';
};

export const setActiveLang = (lang) => {
    const ds = getSystemState()._ds;
    const nextLang = String(lang || 'en').trim() || 'en';
    if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.lang = nextLang;
    }
    updateSystemState({ _ds: { ...ds, activeLang: nextLang } });
};

const getLocaleOverlay = () => {
    const content = getContent();
    const lang = getActiveLang();
    return content.i18n?.[lang] || null;
};

export const contentAccessor = {
    getMeta: () => getContent().meta || {},
    getLang: getActiveLang,
    getUi: () => {
        const base = getContent().ui || {};
        const overlay = getLocaleOverlay()?.ui;
        return overlay ? deepMerge(base, overlay) : base;
    },
    getOracle: () => getContent().oracle || {},
    getRoles: () => getContent().roles || {},
    getBusinessLogic: () => {
        const base = getContent().businessLogic || {};
        const editorialOverride = getLocaleOverlay()?.editorialPages;
        if (!editorialOverride) return base;
        return {
            ...base,
            editorialPages: deepMerge(base.editorialPages || {}, editorialOverride)
        };
    },
    getResources: () => getContent().companyResources || {},
    getCatalog: () => getContent().catalog || {},
    getCorpDocs: () => getContent().corpDocs || {},
    getCorpDocByHref: (href) => _docsByHref.get(_normalizePath(href)) || null,
    getCorpHeader: () => {
        const base = getContent().corpHeader || {};
        const headerOverride = getLocaleOverlay()?.corpHeader;
        if (!headerOverride) return base;
        const labelMap = headerOverride.navLabels || {};
        const translateNav = (items = []) => items.map((item) => {
            if (!item || item.divider) return item;
            const translatedLabel = (item.href && labelMap[item.href]) || item.label;
            return {
                ...item,
                label: translatedLabel,
                children: Array.isArray(item.children) ? translateNav(item.children) : item.children
            };
        });
        return {
            ...base,
            copyright: headerOverride.copyright || base.copyright,
            navItems: translateNav(base.navItems || [])
        };
    },
    getHeaderByHref: (href) => _headerByHref.get(_normalizePath(href)) || null
};
