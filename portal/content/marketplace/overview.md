# Bitcoin Escrow, Action Scheduling & L402 Streaming Architecture

Okaneda.com unifies physical retail, digital asset fulfillment, dynamic auctions, holistic healthcare scheduling, and metered media streaming on native Bitcoin payment rails.

## Dual-Rail Settlement Model

Orders route automatically between off-chain Lightning channels and collaborative on-chain multi-signature contracts based on order value thresholds and live node liquidity defined in the portal configuration.

### Lightning HODL Invoices
Digital payloads, scheduled clinical deposits, and lower-value retail orders lock Satoshis off-chain via preimage-gated HODL invoices. Funds settle to the vendor once file decryption, session check-in, or carrier delivery confirmation occurs, or revert cleanly to the buyer if fulfillment expires.

### 2-of-3 Taproot Multi-Sig PSBT Escrow
Higher-value tangible shipments and settled auction lots generate a collaborative 2-of-3 Partially Signed Bitcoin Transaction (PSBT) address across three independent keys:
* **Buyer Key:** Generated locally via browser or hardware wallet extended public key (`xpub`).
* **Merchant / Practitioner Key:** Registered vendor settlement `xpub`.
* **Okaneda Arbiter Key:** Used strictly for dispute resolution if carrier tracking or authentication fails.

## L402 & WebLN On-Demand Streams

Media creators, holistic educators, and live auctioneers stream low-latency HLS and WebRTC channels metered via L402 (macaroon + Lightning payment proof) tokens. Viewers pay per minute watched without pre-funding custodial platform balances.

## Three-Axis Dynamic Flow Routing

Every marketplace route evaluates three runtime signals before mounting a Lit flow view:
1. **Role Permissions:** Tailors capabilities across Guests, Buyers/Patients, Merchants, Auctioneers, Verified Practitioners (`D.C.`, `L.Ac.`), Stream Creators, and Arbiters.
2. **Business Logic State:** Enforces credential attestation gates, COA lot verification, and multi-sig value thresholds.
3. **Company Resources:** Monitors LND inbound channel capacity, WebRTC/L402 CDN stream slots, arbiter quorum availability, and verified dispensary batch lots, activating on-chain or VOD fallbacks when live capacity tightens.
