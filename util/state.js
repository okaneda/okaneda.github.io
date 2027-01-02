/**
 * @file state.js
 * @purpose Centralized reactive state container for Okaneda.com & Inori bridge.
 */

'use strict';

const createInitialState = () => ({
    _session_id: '',
    _ds: {
        content: null,
        activeLang: '',
        activeRole: '',
        credentialVerified: false,
        activeRoute: '',
        activeOrder: null,
        bidBonds: {},
        scheduledActions: [],
        streamMeters: {},
        ledgerRecords: [],
        tenant: {
            inSession: false,
            logs: [],
            plans: null,
            scheduler: { bookings: [], refills: [] },
            subscriptions: {},
            transactions: { list: [] }
        },
        tenants: { list: [] }
    }
});

let _state = createInitialState();

export const getSystemState = () => _state;

export const updateSystemState = (patch = {}) => {
    if (patch._ds) {
        _state._ds = { ..._state._ds, ...patch._ds };
    }
    const { _ds, ...rest } = patch;
    _state = { ..._state, ...rest };
    window.dispatchEvent(new CustomEvent('okaneda-state-change', { detail: _state }));
    return _state;
};

export const resetSystemState = () => {
    const preservedContent = _state._ds?.content || null;
    const preservedLang = _state._ds?.activeLang || '';
    _state = createInitialState();
    _state._ds.content = preservedContent;
    _state._ds.activeLang = preservedLang;
    _state._ds.activeRole = preservedContent?.roles?.defaultRole || '';
    return _state;
};
