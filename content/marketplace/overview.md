# Unified eBay-Style Marketplace, Auctions & Multi-Asset Architecture

Okaneda.com rolls out **Marketplace** and **Dynamic Auctions** as a single unified **eBay-Style Bitcoin Marketplace**, combining fixed-price ("Buy It Now"), Best Offer, timed/reserve auctions, holistic healthcare provisioning, real estate portals, and L402 on-demand streams on native Bitcoin rails.

## Unified eBay-Style Marketplace & Auction Rollout

Rather than separating retail shopping from auction bidding, merchants and buyers operate inside one shared marketplace:
* **Buy It Now & Best Offer:** Instant fixed-price checkout for physical retail, digital assets, nutritional supplements, and COA-verified traditional Chinese herbs.
* **Timed, Reserve & Live Auctions:** Competitive bidding backed by refundable **Lightning HODL Bid Bonds** (1%–5% off-chain holds) that deter shill bidding and non-paying winners.

## Dual-Rail Settlement Model

Orders and winning bids route automatically between off-chain Lightning channels and collaborative on-chain multi-signature contracts based on order value thresholds and live node liquidity defined in `scripts/dev.json`.

### Lightning HODL Invoices
Digital payloads, scheduled clinical deposits, and lower-value retail orders lock Satoshis off-chain via preimage-gated HODL invoices. Funds settle to the vendor once file decryption, session check-in, or carrier delivery confirmation occurs, or revert cleanly to the buyer if fulfillment expires.

### 2-of-3 Taproot Multi-Sig PSBT Escrow
Higher-value tangible shipments, real estate deposits, and settled auction lots generate a collaborative 2-of-3 Partially Signed Bitcoin Transaction (PSBT) address across three independent keys:
* **Buyer Key:** Generated locally via browser or hardware wallet extended public key (`xpub`).
* **Merchant / Practitioner / Owner Key:** Registered vendor settlement `xpub`.
* **Okaneda Arbiter Key:** Used strictly for dispute resolution if carrier tracking, inspection, or authentication fails.

## L402 & WebLN On-Demand Streams

Media creators, holistic educators, and live auctioneers stream low-latency HLS and WebRTC channels metered via L402 (macaroon + Lightning payment proof) tokens. Viewers pay per minute watched without pre-funding custodial platform balances.
