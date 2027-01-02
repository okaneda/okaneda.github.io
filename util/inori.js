/**
 * @file inori.js
 * @purpose Application bootstrap and unified API factory wiring content, Bitcoin rails,
 *          Action Scheduler, i18n locale switching, and 3-axis ACL.
 */

import { getSystemState, updateSystemState, resetSystemState } from 'core/util/state.js';
import { loadPortalJson, contentAccessor, getActiveLang, setActiveLang } from 'core/util/content.js';
import {
    fiatToSats,
    satsToBtc,
    resolveSettlementRail,
    lockAuctionHodlBond,
    stageEscrowOrder,
    advanceEscrowOrder,
    tickL402StreamMeter
} from 'core/util/bitcoin.js';
import {
    setActiveRole,
    setCredentialVerified,
    toggleResourceSimulation,
    resolvePageContext
} from 'core/util/acl.js';

'use strict';

export const Inori = async (jsonUrl = './scripts/dev.json') => {
    await loadPortalJson(jsonUrl);

    return {
        env: {
            content: contentAccessor,
            channels: () => contentAccessor.getCatalog().streams || [],
            lang: getActiveLang,
            setLang: setActiveLang
        },
        acl: {
            activeRole: () => getSystemState()._ds.activeRole,
            setRole: setActiveRole,
            isCredentialVerified: () => getSystemState()._ds.credentialVerified,
            verifyCredential: setCredentialVerified,
            toggleResource: toggleResourceSimulation,
            resolveContext: resolvePageContext
        },
        btc: {
            fiatToSats,
            satsToBtc,
            resolveSettlementRail,
            lockAuctionHodlBond,
            stageEscrowOrder,
            advanceEscrowOrder,
            tickL402StreamMeter,
            activeOrder: () => getSystemState()._ds.activeOrder,
            bidBonds: () => getSystemState()._ds.bidBonds,
            streamMeters: () => getSystemState()._ds.streamMeters,
            ledger: () => getSystemState()._ds.ledgerRecords
        },
        tenant: {
            session_id: () => getSystemState()._session_id || 'sess-okaneda-local',
            inSession: () => Boolean(getSystemState()._ds.tenant.inSession),
            in_session: () => Boolean(getSystemState()._ds.tenant.inSession),
            setSession: (flag) => {
                const ds = getSystemState()._ds;
                updateSystemState({ _ds: { ...ds, tenant: { ...ds.tenant, inSession: Boolean(flag) } } });
            },
            logs: () => getSystemState()._ds.tenant.logs || [],
            plans: (updates) => {
                const ds = getSystemState()._ds;
                if (updates) {
                    ds.tenant.plans = { ...ds.tenant.plans, ...updates };
                    updateSystemState({ _ds: { ...ds } });
                }
                return ds.tenant.plans;
            },
            scheduler: (updates) => {
                const ds = getSystemState()._ds;
                if (updates) {
                    ds.tenant.scheduler = {
                        bookings: updates.bookings || ds.tenant.scheduler.bookings,
                        refills: updates.refills || ds.tenant.scheduler.refills
                    };
                    updateSystemState({ _ds: { ...ds } });
                }
                return ds.tenant.scheduler;
            }
        },
        util: {
            reset: resetSystemState
        }
    };
};
