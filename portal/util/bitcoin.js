/**
 * @file bitcoin.js
 * @purpose Oracle quotes, HODL bid-bonds, L402 stream meter, and 2-of-3 PSBT settlement engine.
 */

import { getSystemState, updateSystemState } from 'core/util/state.js';
import { contentAccessor } from 'core/util/content.js';

'use strict';

export const fiatToSats = (fiatAmount = 0) => {
    const oracle = contentAccessor.getOracle();
    const rate = Number(oracle.btcFiatRate) || 98500;
    const satsPerBtc = Number(oracle.satsPerBtc) || 100000000;
    return Math.round((Number(fiatAmount || 0) / rate) * satsPerBtc);
};

export const satsToBtc = (sats = 0) => {
    const oracle = contentAccessor.getOracle();
    const satsPerBtc = Number(oracle.satsPerBtc) || 100000000;
    return (Number(sats || 0) / satsPerBtc).toFixed(8);
};

export const resolveSettlementRail = (fiatAmount = 0) => {
    const logic = contentAccessor.getBusinessLogic();
    const resources = contentAccessor.getResources();
    const lnd = resources.lightningNode || {};
    const threshold = Number(logic.multisigThresholdFiat) || 500;
    const sats = fiatToSats(fiatAmount);
    const lndHealthy = Boolean(lnd.online) &&
        Number(lnd.inboundCapacitySats || 0) >= Math.max(sats, Number(lnd.minHealthySats || 0));

    if (Number(fiatAmount) >= threshold || !lndHealthy) {
        return 'onchain_psbt_2of3';
    }
    return 'lightning_hodl';
};

export const lockAuctionHodlBond = (auction, bidFiat) => {
    const logic = contentAccessor.getBusinessLogic();
    const bidSats = fiatToSats(bidFiat);
    const bondSats = Math.max(
        Math.round(bidSats * (Number(logic.bidBondRate) || 0.03)),
        Number(logic.minBidBondSats) || 5000
    );
    const ds = getSystemState()._ds;
    const nextBonds = {
        ...ds.bidBonds,
        [auction.id]: {
            auctionId: auction.id,
            bidFiat: Number(bidFiat),
            bidSats,
            bondSats,
            status: 'hodl_locked',
            lockedAt: new Date().toISOString()
        }
    };
    updateSystemState({ _ds: { ...ds, bidBonds: nextBonds } });
    return nextBonds[auction.id];
};

export const stageEscrowOrder = (item, mode = 'fixed_price') => {
    const ds = getSystemState()._ds;
    const fiatPrice = Number(item.fiatPrice || 0);
    const sats = fiatToSats(fiatPrice);
    const rail = resolveSettlementRail(fiatPrice);
    const order = {
        orderId: `ord_${Date.now().toString(36)}`,
        item,
        mode,
        fiatPrice,
        sats,
        rail,
        stepIndex: 0,
        status: 'staged',
        createdAt: new Date().toISOString()
    };
    updateSystemState({ _ds: { ...ds, activeOrder: order } });
    return order;
};

export const advanceEscrowOrder = () => {
    const ds = getSystemState()._ds;
    const order = ds.activeOrder;
    const steps = contentAccessor.getBusinessLogic().escrowSteps || [];
    if (!order || order.stepIndex >= steps.length - 1) return order;

    const nextIndex = order.stepIndex + 1;
    const completed = nextIndex === steps.length - 1;
    const updatedOrder = {
        ...order,
        stepIndex: nextIndex,
        status: completed ? 'settled' : 'in_progress'
    };

    const nextLedger = completed
        ? [
            {
                id: order.orderId,
                title: order.item?.title || 'Order Settlement',
                rail: order.rail,
                sats: order.sats,
                settledAt: new Date().toISOString()
            },
            ...(ds.ledgerRecords || [])
        ]
        : ds.ledgerRecords;

    updateSystemState({
        _ds: {
            ...ds,
            activeOrder: updatedOrder,
            ledgerRecords: nextLedger
        }
    });
    return updatedOrder;
};

export const tickL402StreamMeter = (stream, minutes = 1) => {
    const ds = getSystemState()._ds;
    const prev = ds.streamMeters?.[stream.id] || { minutesWatched: 0, satsSpent: 0 };
    const deltaSats = Math.round(Number(stream.satsPerMinute || 0) * Number(minutes || 1));
    const nextMeter = {
        minutesWatched: prev.minutesWatched + Number(minutes || 1),
        satsSpent: prev.satsSpent + deltaSats,
        lastTickAt: new Date().toISOString()
    };
    updateSystemState({
        _ds: {
            ...ds,
            streamMeters: { ...ds.streamMeters, [stream.id]: nextMeter }
        }
    });
    return nextMeter;
};
