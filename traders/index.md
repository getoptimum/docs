---
title: Optimum for Traders
description: Choose a Hyperliquid or Robinhood Chain feed, get a key, and open the matching quick start.
---

# Optimum for Traders

Optimum for Traders delivers Hyperliquid market data and the Robinhood Chain sequencer feed over authenticated WebSocket endpoints. You connect with a feed key from [Console](https://console.getoptimum.xyz/). You do not run a node.

## What do you need to receive?

Pick the data first. Each choice opens the example for that feed. A feed works only when that plan is active on your key.

* **Best bid and offer, plus trades.** Prerequisite: a top-of-book plan (`/hl-tob`, `/hl-tob-xyz`, or `/hl-tob-hip4`). [Open the top-of-book example](/traders/hyperliquid/quick-start#top-of-book).
* **Individual orders and full depth.** Prerequisite: a market-by-order plan (`/hl-mbo`, `/hl-mbo-xyz`, or `/hl-mbo-hip4`). [Open the market-by-order example](/traders/hyperliquid/quick-start#market-by-order).
* **Robinhood Chain sequencer messages.** Prerequisite: the Robinhood Chain plan (`/rh`). [Open the Robinhood Chain quick start](/traders/robinhood-chain/quick-start).

Hyperliquid markets are separate plans:

* Native perpetuals: `/hl-tob` or `/hl-mbo`
* trade.xyz HIP-3: `/hl-tob-xyz` or `/hl-mbo-xyz`, symbols such as `xyz:TSLA`
* HIP-4 outcome markets: `/hl-tob-hip4` or `/hl-mbo-hip4`, symbols such as `#N`

A HIP-3 plan includes the HIP-4 feed of the same depth. The included feed is still its own connection.

## Start here

* **Need a key?** [Authentication](/traders/authentication) covers Console, the key file, and the handshake.
* **Already have a key?** Open the [Hyperliquid quick start](/traders/hyperliquid/quick-start) or the [Robinhood Chain quick start](/traders/robinhood-chain/quick-start). A Robinhood reader can stay on the Robinhood Chain pages.
* **Compare latency?** [Benchmark](/traders/benchmark) races Optimum against the public feed on your own host.

<p class="traders-diagram-note">Copy the <code>ofk_</code> feed key from Console under Feeds → My feeds and keys. Open one compressed WebSocket per feed to <code>nrt</code>, <code>iad</code>, <code>cmh</code>, or <code>lhr</code> on port 443. <code>permessage-deflate</code> is required. The endpoint forwards the first copy of each Hyperliquid or Robinhood Chain message.</p>

<svg class="traders-diagram" viewBox="0 0 1100 248" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Subscribe in Console to get one feed key, open a compressed WebSocket to the nearest regional endpoint, and receive Hyperliquid or Robinhood Chain feeds">
  <defs>
    <marker id="o4t-ov-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
      <path d="M0,0 L10,5 L0,10 L2.2,5 Z" fill="currentColor" fill-opacity="0.55"></path>
    </marker>
  </defs>
  <line x1="332" y1="124" x2="408" y2="124" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#o4t-ov-arrow)"></line>
  <text x="370" y="108" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.7" style="text-transform:uppercase">ofk_ key</text>
  <line x1="708" y1="124" x2="784" y2="124" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#o4t-ov-arrow)"></line>
  <text x="746" y="108" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.7" style="text-transform:uppercase">WSS :443</text>
  <rect x="24" y="48" width="308" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="178" y="84" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">Console</text>
  <text x="178" y="118" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.4" fill="currentColor">Feed key</text>
  <text x="178" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">Feeds → My feeds and keys</text>
  <text x="178" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">one key for active feeds</text>
  <rect x="408" y="48" width="300" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="558" y="84" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">Regional endpoint</text>
  <text x="558" y="118" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">One URL per feed</text>
  <text x="558" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">nrt, iad, cmh, or lhr</text>
  <text x="558" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">permessage-deflate required</text>
  <rect x="784" y="40" width="292" height="168" rx="20" fill="#B87CFF" fill-opacity="0.07" stroke="#B87CFF" stroke-width="2"></rect>
  <text x="930" y="80" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="#B87CFF" style="text-transform:uppercase">Your client</text>
  <text x="930" y="116" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">Live feeds</text>
  <text x="930" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.78">Hyperliquid perps, HIP-3, HIP-4</text>
  <text x="930" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">Robinhood Chain /rh</text>
</svg>

Every regional endpoint reads all of that region's Optimum nodes and forwards the first copy of each message. One connection per feed is enough, and losing a single node does not interrupt your stream.

## Choose a feed {#launch-feeds}

This catalog is the set of feeds. Starting a connection is the quick start for the feed you own.

* [Hyperliquid](/traders/hyperliquid/) native perpetuals, top of book and trades: `/hl-tob`, compressed binary frames (v3.3.0)
* [Hyperliquid](/traders/hyperliquid/) native perpetuals, market by order: `/hl-mbo`, compressed binary frames (v3.4.0)
* [Hyperliquid](/traders/hyperliquid/) HIP-3, top of book and trades: `/hl-tob-xyz`, compressed binary frames (v3.3.0)
* [Hyperliquid](/traders/hyperliquid/) HIP-3, market by order: `/hl-mbo-xyz`, compressed binary frames (v3.4.0)
* [Hyperliquid](/traders/hyperliquid/) HIP-4, top of book and trades: `/hl-tob-hip4`, compressed binary frames (v3.3.0)
* [Hyperliquid](/traders/hyperliquid/) HIP-4, market by order: `/hl-mbo-hip4`, compressed binary frames (v3.4.0)
* [Robinhood Chain](/traders/robinhood-chain/) sequencer feed: `/rh`, compressed JSON text frames

All feeds use TCP port 443, the `ofk_` key handshake, and required `permessage-deflate` compression. Hostnames are `turbo-nrt`, `turbo-iad`, `turbo-cmh`, and `turbo-lhr`. [Endpoints](/traders/endpoints) records which feeds were checked on each hostname, and the Store, Console, and CLI labels that still differ from that check.

## Where to go next

* [Hyperliquid quick start](/traders/hyperliquid/quick-start) streams one Hyperliquid feed you own.
* [Robinhood Chain quick start](/traders/robinhood-chain/quick-start) connects to `/rh` and prints sequencer messages.
* [Endpoints](/traders/endpoints) lists every regional host, feed path, compression rule, and status code.
* [Troubleshoot](/traders/help/troubleshoot) covers refused handshakes, lag, and resync.
* [Benchmark](/traders/benchmark) compares arrival time with the public feed from one host.
