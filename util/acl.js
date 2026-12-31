/**
 * @file acl.js
 * @purpose 3-Axis Resolver: Role x Business Logic x Company Resources.
 */

import { getSystemState, updateSystemState } from 'core/util/state.js';
import { contentAccessor } from 'core/util/content.js';
import { _normalizePath } from 'core/util/utils.js';

'use strict';

export const setActiveRole = (roleKey) => {
    const ds = getSystemState()._ds;
    updateSystemState({ _ds: { ...ds, activeRole: roleKey } });
};

export const setCredentialVerified = (verified) => {
    const ds = getSystemState()._ds;
    updateSystemState({ _ds: { ...ds, credentialVerified: Boolean(verified) } });
};

export const toggleResourceSimulation = (resourceKey, field, value) => {
    const ds = getSystemState()._ds;
    const content = ds.content || {};
    const resources = content.companyResources || {};
    const target = resources[resourceKey] || {};
    const updatedResources = {
        ...resources,
        [resourceKey]: { ...target, [field]: value }
    };
    updateSystemState({
        _ds: {
            ...ds,
            content: { ...content, companyResources: updatedResources }
        }
    });
};

export const resolvePageContext = (href = '') => {
    const ds = getSystemState()._ds;
    const rolesCfg = contentAccessor.getRoles();
    const logic = contentAccessor.getBusinessLogic();
    const resources = contentAccessor.getResources();

    const roleKey = ds.activeRole || rolesCfg.defaultRole || 'buyer';
    const roleDef = rolesCfg.definitions?.[roleKey] || { label: roleKey, allowedFlows: [], canTransact: false };

    const normalized = _normalizePath(href || ds.activeRoute || '/marketplace/catalog');
    const routeCfg = logic.flowRouting?.[normalized] || { flow: 'catalog', categoryFilter: 'all' };

    let resolvedFlow = routeCfg.flow || 'catalog';
    if (resolvedFlow === 'clinic' && roleDef.requiresCredential && !ds.credentialVerified) {
        resolvedFlow = routeCfg.unverifiedRedirectFlow || 'credential-gate';
    }

    const lnd = resources.lightningNode || {};
    const cdn = resources.streamCdn || {};

    return {
        href: normalized,
        roleKey,
        roleDef,
        flow: resolvedFlow,
        routeCfg,
        resources,
        resourceFlags: {
            lndOnline: Boolean(lnd.online) && Number(lnd.inboundCapacitySats || 0) >= Number(lnd.minHealthySats || 0),
            liveCdnAvailable: Boolean(cdn.webrtcTurnOnline) && Number(cdn.activeStreams || 0) < Number(cdn.maxStreams || 0)
        }
    };
};
