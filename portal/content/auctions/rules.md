# Dynamic Auction & Lightning HODL Bid-Bond Rules

Okaneda.com supports timed auctions, reserve-price listings, proxy ceilings, and live-streamed showcase bidding settled in Bitcoin.

## Cryptographic Bid Bonds

Online auctions frequently encounter shill bidding and non-paying winners. To deter spoofing without taking unilateral custody of pooled deposits, Okaneda.com requires bidders to authorize a configurable **Lightning HODL Bid Bond** (typically 3% of the bid value or the configured minimum Satoshi floor).

### Losing & Outbid Holds
When a bidder is outbid or an auction closes below reserve, the associated HODL invoice is canceled off-chain so locked channel liquidity returns immediately without on-chain miner fees.

### Winning Settlement & Default Forfeiture
* **Standard Settlement:** The winning bidder's HODL bond credits directly toward final checkout or 2-of-3 Multi-Sig PSBT funding within the configured settlement window.
* **Settlement Default:** If a winning bidder fails to fund final escrow within the settlement window, the bid bond settles to compensate auction relisting and seller opportunity costs.

## Live Video Auction Integration

Auctions linked to an active `<streaming-channels>` broadcast embed real-time video inside `<flow-auction-stage>`. If live WebRTC/CDN transcoding slots reach capacity, the stage transitions automatically to asynchronous bid-ladder mode so bidding continues uninterrupted.
