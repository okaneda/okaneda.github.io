/**
 * @file utils.js
 * @purpose Pure path normalizers, Satoshi/fiat formatters, and ID helpers.
 */

'use strict';

export const _normalizePath = (href = '') => {
    const cleaned = String(href || '').trim().replace(/^#/, '');
    if (!cleaned) return '/';
    return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
};

export const _convertPath2Id = (href = '') =>
    _normalizePath(href)
        .replace(/^\/+|\/+$/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .toLowerCase() || 'home';

export const formatNumber = (value = 0) =>
    new Intl.NumberFormat('en-US').format(Number(value) || 0);

export const formatFiat = (amount = 0, symbol = '$') =>
    `${symbol}${new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(Number(amount) || 0)}`;

export const formatSats = (sats = 0, unit = 'sats') =>
    `${formatNumber(Math.round(Number(sats) || 0))} ${unit}`.trim();
