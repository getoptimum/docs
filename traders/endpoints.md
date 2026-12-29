---
title: Endpoints
description: Regional WebSocket endpoints, feed paths, required compression, failover, and status codes for Optimum for Traders.
---

# Endpoints

Each region has one load-balanced endpoint on TCP port 443. Connect to the hostname, once. The load balancer chooses a server, and that server forwards the first copy of each message it has from the Optimum nodes in the region. Do not pin one address behind the hostname, and do not open a second connection to the same feed to look for a faster server: a second connection uses another slot of that feed's limit, in every region. Connect to the region closest to your host, and pick the path for the feed you want.

<p class="traders-diagram-note">Choose the nearest metro: <code>nrt</code>, <code>iad</code>, <code>cmh</code>, or <code>lhr</code>, all on TCP 443. Open one URL per feed, such as <code>/hl-mbo</code>, <code>/hl-tob</code>, or <code>/rh</code>, with deflate and <code>bearer.ofk_</code>. The endpoint forwards the first copy of each message, arbitrated across that region's nodes. Fail over to another metro only after this connection fails.</p>

<svg class="traders-diagram" viewBox="0 0 1100 248" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Choose the nearest regional endpoint among Tokyo, Washington D.C., Columbus Ohio, or London, connect to a Hyperliquid or Robinhood Chain path on port 443, and receive the first deduplicated copy of every message">
  <defs>
    <marker id="ep-o4t-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
      <path d="M0,0 L10,5 L0,10 L2.2,5 Z" fill="currentColor" fill-opacity="0.55"></path>
    </marker>
  </defs>
  <line x1="332" y1="124" x2="408" y2="124" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#ep-o4t-arrow)"></line>
  <text x="370" y="108" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.7" style="text-transform:uppercase">nearest</text>
  <line x1="708" y1="124" x2="784" y2="124" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#ep-o4t-arrow)"></line>
  <text x="746" y="108" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.7" style="text-transform:uppercase">first copy</text>
  <rect x="24" y="48" width="308" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="178" y="84" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">Regions</text>
  <text x="178" y="118" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">Four metros</text>
  <text x="178" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">nrt · iad · cmh · lhr</text>
  <text x="178" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">all on TCP 443</text>
  <rect x="408" y="48" width="300" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="558" y="84" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">Feed path</text>
  <text x="558" y="118" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">One URL per feed</text>
  <text x="558" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="500" fill="currentColor" fill-opacity="0.72">/hl-mbo* · /hl-tob* · /rh</text>
  <text x="558" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">deflate + bearer.ofk_</text>
  <rect x="784" y="40" width="292" height="168" rx="20" fill="#B87CFF" fill-opacity="0.07" stroke="#B87CFF" stroke-width="2"></rect>
  <text x="930" y="80" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="#B87CFF" style="text-transform:uppercase">Delivery</text>
  <text x="930" y="116" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">Deduplicated stream</text>
  <text x="930" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.78">arbitrated across nodes</text>
  <text x="930" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">fail over to another metro</text>
</svg>

## Regions

| Region | Metro code | Location | Hostname | Feeds |
| --- | --- | --- | --- | --- |
| Tokyo | `nrt` | AWS `ap-northeast-1` | `turbo-nrt.getoptimum.io` | Hyperliquid, Robinhood Chain |
| Washington, D.C. | `iad` | AWS `us-east-1` | `turbo-iad.getoptimum.io` | Hyperliquid, Robinhood Chain |
| Columbus, Ohio | `cmh` | AWS `us-east-2` | `turbo-cmh.getoptimum.io` | Hyperliquid, Robinhood Chain |
| London | `lhr` | AWS `eu-west-2` | `turbo-lhr.getoptimum.io` | Hyperliquid, Robinhood Chain |

All feeds run on TCP port 443 over TLS (`wss://`). If your firewall filters outbound traffic, allowing TCP 443 to these hostnames is enough.

On 2026-12-29 an authorized Global key received messages on `/rh`, `/hl-tob`, `/hl-mbo`, `/hl-tob-xyz`, and `/hl-mbo-xyz` at `nrt`, `iad`, `cmh`, and `lhr`. That check did not cover HIP-4. Connect to the hostname in the tables. Labels on other products can still differ: the Store sells these feeds as **Global**, the Robinhood Chain card can still say **Tokyo**, Console **My feeds** lists Tokyo, Ohio, and Washington, D.C., and `hlfeed -h` in v0.3.2 still describes `lhr` as not generally available. **My feeds** can also list fewer Robinhood Chain regions than these hostnames. Those flags change the Console display.

## Feed paths

| Feed | Path | Regions | Example |
| --- | --- | --- | --- |
| Hyperliquid Native Perps (Market by Order) | `/hl-mbo` | Tokyo (`nrt`), Washington, D.C. (`iad`), Columbus, Ohio (`cmh`), London (`lhr`) | `wss://turbo-nrt.getoptimum.io/hl-mbo` |
| Hyperliquid HIP-3 Markets (Market by Order) | `/hl-mbo-xyz` | Tokyo (`nrt`), Washington, D.C. (`iad`), Columbus, Ohio (`cmh`), London (`lhr`) | `wss://turbo-nrt.getoptimum.io/hl-mbo-xyz` |
| Hyperliquid HIP-4 Outcome Markets (Market by Order) | `/hl-mbo-hip4` | Tokyo (`nrt`), Washington, D.C. (`iad`), Columbus, Ohio (`cmh`), London (`lhr`) | `wss://turbo-nrt.getoptimum.io/hl-mbo-hip4` |
| Hyperliquid Native Perps (Top of Book & Trades) | `/hl-tob` | Tokyo (`nrt`), Washington, D.C. (`iad`), Columbus, Ohio (`cmh`), London (`lhr`) | `wss://turbo-nrt.getoptimum.io/hl-tob` |
| Hyperliquid HIP-3 Markets (Top of Book & Trades) | `/hl-tob-xyz` | Tokyo (`nrt`), Washington, D.C. (`iad`), Columbus, Ohio (`cmh`), London (`lhr`) | `wss://turbo-nrt.getoptimum.io/hl-tob-xyz` |
| Hyperliquid HIP-4 Outcome Markets (Top of Book & Trades) | `/hl-tob-hip4` | Tokyo (`nrt`), Washington, D.C. (`iad`), Columbus, Ohio (`cmh`), London (`lhr`) | `wss://turbo-nrt.getoptimum.io/hl-tob-hip4` |
| Robinhood Chain sequencer feed | `/rh` | Tokyo (`nrt`), Washington, D.C. (`iad`), Columbus, Ohio (`cmh`), London (`lhr`) | `wss://turbo-nrt.getoptimum.io/rh` |

HIP-4 uses the same four hostnames. The 2026-12-29 stream check did not include `/hl-tob-hip4` or `/hl-mbo-hip4`.

A Robinhood Chain connection uses the infrastructure in that region:

| Region | URL |
| --- | --- |
| Columbus, Ohio | `wss://turbo-cmh.getoptimum.io/rh` |
| Washington, D.C. | `wss://turbo-iad.getoptimum.io/rh` |
| Tokyo | `wss://turbo-nrt.getoptimum.io/rh` |
| London | `wss://turbo-lhr.getoptimum.io/rh` |

## Compression is required

Every feed compresses messages on the wire using WebSocket `permessage-deflate` (RFC 7692) with `server_no_context_takeover` and a 15-bit server window:

* Hyperliquid messages compress to roughly one-third of their raw size.
* Robinhood Chain messages compress to roughly 40% of their raw size.

Your WebSocket client must offer `permessage-deflate` and accept `server_no_context_takeover` with a 15-bit window. Most modern libraries do this by default (for example, Python's `websockets`). In Go's `github.com/coder/websocket`, set `CompressionMode: websocket.CompressionNoContextTakeover`. Both `hlfeed` and current builds of `tn-edge-recv` negotiate this automatically.

A client that does not offer compatible compression is refused before the upgrade with **HTTP 400**.

## Failover

A dropped socket and a regional outage are different.

Within a region, one URL is enough, because every server behind the load balancer reads all of that region's Optimum nodes. `hlfeed` and `client.Subscribe` redial that same URL with backoff after a network drop, HTTP 503, or 5 seconds of silence. HTTP 400, 401, and 403 stop the retry. Those codes are a rejected handshake, and dialing again will not succeed until the key, the feed, the metro, or the connection count changes. See [Refusals and closes](/traders/authentication#refusals-and-closes).

Another metro is a different URL (`turbo-iad.getoptimum.io` after `turbo-cmh.getoptimum.io`, for example). The CLI and the Go client do not switch to it. Open it yourself after the first connection has failed, or pass both URLs to [`tn-edge-recv`](/traders/hyperliquid/multicast-receiver) by repeating that feed's URL flag. A URL you have only written down uses no connection. A second socket you leave open is a live standby: it counts toward the same per-feed limit as the primary for as long as it is connected. Keep it closed until the primary fails. See [Authentication](/traders/authentication).

Frames after the gap still have to pass the [order-book recovery rules](/traders/hyperliquid/wire-format#5-behavior-and-order-book-rebuild-rules) before an MBO book is usable again.

## Status and close codes

| Code | Meaning | What to do |
| --- | --- | --- |
| **HTTP 101** | Upgrade accepted | Read frames; confirm `Sec-WebSocket-Protocol` echoes `bearer.<key>` |
| **HTTP 400** | Compression not offered or incompatible | Enable `permessage-deflate` with `server_no_context_takeover` (15-bit window) |
| **HTTP 401** or **403** | Authentication or authorization refused | The key was not accepted. Verify the key, that the feed and metro region are active on your account, and that this feed is under its live connection limit. Either code is the same refusal |
| **HTTP 404** | Unknown feed path | Use `/hl-mbo`, `/hl-mbo-xyz`, `/hl-mbo-hip4`, `/hl-tob`, `/hl-tob-xyz`, `/hl-tob-hip4`, or `/rh` |
| **HTTP 426** | Not a WebSocket upgrade | Connect with a WebSocket client over `wss://` |
| **HTTP 503** | Regional server temporarily lost upstream for this feed | Retry this URL with backoff. Another region is a separate URL you open yourself |
| **WS 1001** | Server is draining or being replaced | Reconnect |
| **WS 1008** | Key was rotated, revoked, or expired | Check **Feeds → My feeds and keys** in Console and update your key file |

## Next steps

* Hyperliquid: [quick start](/traders/hyperliquid/quick-start), then [wire format](/traders/hyperliquid/wire-format) if you decode frames yourself.
* Robinhood Chain: [quick start](/traders/robinhood-chain/quick-start), then [messages](/traders/robinhood-chain/messages).
* Either chain: [Troubleshoot](/traders/help/troubleshoot) and [Benchmark](/traders/benchmark).
