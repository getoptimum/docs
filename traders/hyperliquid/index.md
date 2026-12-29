---
title: Hyperliquid feeds
description: Hyperliquid Level 4 (L4) full order book and Level 1 (L1) top-of-book feeds for native perpetuals, trade.xyz HIP-3 markets, and HIP-4 outcome markets.
---

# Hyperliquid feeds

Optimum for Traders delivers six Hyperliquid feeds, split by depth and by market. Best bid and offer (BBO) — Top of book (TOB): `/hl-tob`, `/hl-tob-xyz`, and `/hl-tob-hip4`. Full depth is market by order: `/hl-mbo`, `/hl-mbo-xyz`, and `/hl-mbo-hip4`. Native perps, trade.xyz HIP-3 (`xyz:*`), and HIP-4 outcome markets (`#N`) are separate plans. Each HIP-3 plan includes the HIP-4 feed of the same depth.

<p class="traders-diagram-note">One feed key opens <code>wss://turbo-&lt;metro&gt;.getoptimum.io</code>, one socket per feed path. Full order book is <code>/hl-mbo</code>, <code>/hl-mbo-xyz</code>, and <code>/hl-mbo-hip4</code>: every add, cancel, execute, and trade, plus a 15-second book snapshot. Top of book is <code>/hl-tob</code>, <code>/hl-tob-xyz</code>, and <code>/hl-tob-hip4</code>: best bid and offer after each block, plus trades. Native perpetuals, HIP-3, and HIP-4 each have both depths.</p>

<svg class="traders-diagram" viewBox="0 0 1100 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="One feed key opens Hyperliquid paths for native perps, trade.xyz HIP-3 markets, and HIP-4 outcome markets, at full order book and top of book">
  <defs>
    <marker id="hl-paths-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
      <path d="M0,0 L10,5 L0,10 L2.2,5 Z" fill="currentColor" fill-opacity="0.55"></path>
    </marker>
  </defs>
  <line x1="352" y1="136" x2="548" y2="90" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#hl-paths-arrow)"></line>
  <text x="444" y="96" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.7" style="text-transform:uppercase">/hl-mbo*</text>
  <line x1="352" y1="184" x2="548" y2="230" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#hl-paths-arrow)"></line>
  <text x="444" y="226" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.7" style="text-transform:uppercase">/hl-tob*</text>
  <rect x="24" y="84" width="328" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="188" y="120" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">Same regional endpoint</text>
  <text x="188" y="154" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">One feed key</text>
  <text x="188" y="186" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">wss://turbo-&lt;metro&gt;.getoptimum.io</text>
  <text x="188" y="208" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">one socket per feed path</text>
  <rect x="548" y="20" width="528" height="132" rx="20" fill="#B87CFF" fill-opacity="0.07" stroke="#B87CFF" stroke-width="2"></rect>
  <text x="812" y="56" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="#B87CFF" style="text-transform:uppercase">Full order book · /hl-mbo, -xyz, -hip4</text>
  <text x="812" y="90" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="20" font-weight="400" letter-spacing="-0.5" fill="currentColor">Native Perps, HIP-3, and HIP-4</text>
  <text x="812" y="122" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.78">every add, cancel, execute, trade, and 15 s book snapshot</text>
  <rect x="548" y="168" width="528" height="132" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="812" y="204" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">Top of book · /hl-tob, -xyz, -hip4</text>
  <text x="812" y="238" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="20" font-weight="400" letter-spacing="-0.5" fill="currentColor">Native Perps, HIP-3, and HIP-4</text>
  <text x="812" y="270" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">best bid and offer after each block, plus trades</text>
</svg>

## The feeds

| Feed code | WebSocket path | Contents | Format | Channel | Source ID | Multicast group (optional) | Multicast ports |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `hyper-hl-mbo` | `/hl-mbo` | Hyperliquid native perps, every order | Market-by-order v3.4.0 | 1 | 1 | `233.84.178.28` | 20010 mktdata, 20011 refdata, 20012 snapshot |
| `hyper-xyz-mbo` | `/hl-mbo-xyz` | trade.xyz HIP-3 perps (`xyz:*`), every order | Market-by-order v3.4.0 | 2 | 7 | `233.84.178.30` | 20110 mktdata, 20111 refdata, 20112 snapshot |
| `hyper-hip4-mbo` | `/hl-mbo-hip4` | HIP-4 outcome markets (`#N`), every order | Market-by-order v3.4.0 | 3 | 1 | `239.84.179.3` | 20400 mktdata, 20401 refdata, 20402 snapshot |
| `hyper-hl-tob` | `/hl-tob` | Hyperliquid native perps, best bid and ask | Top-of-book v3.3.0 | 1 | 1 | `233.84.178.27` | 20000 mktdata, 20001 refdata |
| `hyper-xyz-tob` | `/hl-tob-xyz` | trade.xyz HIP-3 perps (`xyz:*`), best bid and ask | Top-of-book v3.3.0 | 2 | 7 | `233.84.178.29` | 20100 mktdata, 20101 refdata |
| `hyper-hip4-tob` | `/hl-tob-hip4` | HIP-4 outcome markets (`#N`), best bid and ask | Top-of-book v3.3.0 | 3 | 1 | `239.84.179.4` | 20500 mktdata, 20501 refdata |

Native paths carry Hyperliquid perpetuals. HIP-3 paths carry trade.xyz markets. HIP-4 paths carry outcome markets. Spot (`@N`) markets are not carried.

In [Console](https://console.getoptimum.xyz/), each feed is its own plan, sold as **Global**. The price of each HIP-3 plan includes the HIP-4 feed of the same depth: `/hl-mbo-xyz` includes `/hl-mbo-hip4`, and `/hl-tob-xyz` includes `/hl-tob-hip4`. You can also buy either HIP-4 feed separately. The included feed is still its own WebSocket connection, with its own connection limit. One `ofk_` key opens every feed active on your account. **My feeds** lists Tokyo, Ohio, and Washington, D.C. London (`lhr`) is a live hostname; see [Endpoints](/traders/endpoints).

## What the feeds carry

The feeds are built from an Optimum Hyperliquid node in Tokyo. Every order event Hyperliquid's chain produces is published block by block, as soon as the node has the complete block.

* **Instruments:** Every listed perpetual on Hyperliquid's native exchange (`/hl-mbo`, `/hl-tob`), and every listed trade.xyz HIP-3 perpetual (`/hl-mbo-xyz`, `/hl-tob-xyz`, symbols such as `xyz:TSLA`). The HIP-4 feeds carry outcome markets (symbols such as `#653240`). Delisted coins are omitted. When a coin is listed or delisted, the instrument set changes and the `Manifest Seq` in `ManifestSummary` advances.
* **Full order book (`/hl-mbo`, `/hl-mbo-xyz`, `/hl-mbo-hip4`):** Carries every resting order: an `OrderAdd` when an order rests on the book, an `OrderCancel` when it leaves without trading, and an `OrderExecute` for each fill against it, each with Hyperliquid's order ID. Each trade also produces one `Trade`. A `BatchBoundary` closes each Hyperliquid block. Because the format has no modify message, an in-place size change is sent as `OrderCancel` (reason `0`, Unknown) followed by `OrderAdd` with the same order ID and the new size. The snapshot port sends every instrument's full book in a 15-second cycle so a new subscriber (or one that lost a frame) can build or repair its books.
* **Top of book (`/hl-tob`, `/hl-tob-xyz`, `/hl-tob-hip4`):** Sends, after each Hyperliquid block, one `Quote` for every instrument whose best bid or ask changed (price, size, or order count), with both sides in full. Each trade produces one `Trade` on the same port. There is no snapshot port: an instrument's first `Quote` is its complete state, and every instrument is resent at least every 15 seconds. On `/hl-tob-hip4`, quotes combine both sides of an outcome, so the best price can come from an order on the other side. `/hl-mbo-hip4` carries each side's own orders. On both HIP-4 feeds, a fill between the two sides of an outcome prints one `Trade` on each side, so adding up both sides counts that fill twice.
* **Not sent:** Liquidation annotations (`Liquidation`, `0x08`). A liquidation's fills still arrive as ordinary executions and trades.

## Ways to consume

The endpoint is open to any WebSocket client, but the wire payload is compressed binary frames in the DoubleZero edge feed format (MBO 3.4.0, TOB 3.3.0). You need a decoder — either Optimum's [`hyperliquid-feed`](https://github.com/getoptimum/hyperliquid-feed) (`hlfeed` CLI or Go packages) or your own.

* **Without the client:** Connect to `wss://turbo-<metro>.getoptimum.io/<feed>`, send your key as the subprotocol `bearer.<key>`, and offer `permessage-deflate`. You decode the binary frames yourself in any language and handle sequencing, duplicates, reconnects, and (for MBO) rebuilding books from snapshots.
* **With the client:** `hlfeed` writes selected decoded JSON event types (`-mode events`) or rebuilt order books (`-mode book`) to `stdout` (heartbeats and raw snapshots are not printed; logs go to `stderr`), and the Go packages (`client`, `wire`, `book`) do the same inside a Go program. Both handle the compression handshake, reconnecting to that same URL with backoff, putting frames back in order, dropping duplicates (keyed by `(magic, channel, port)` across feeds), and building books per `(channel, instrument_id)`. Another metro is a new URL you choose. `-metro` and `client.Endpoint` take one.
* **Which to pick:** Go direct if you already decode this format, write in a language other than Go, or want frames inside your own engine with no extra process. Use `hlfeed` to get running in minutes or to pipe JSON into your own tools. Use the Go packages if your system is in Go. Top of book is easy to read directly; full order book is where the client saves the most work.

### The three ways in

| | Direct to the endpoint | `hlfeed` CLI | Go packages |
| --- | --- | --- | --- |
| **Language** | Any: C++, Rust, Python, Java… | Any (reads JSON lines) | Go |
| **What you get** | Raw binary frames | JSON lines: selected event types (`-mode events`), or books per block (`-mode book`) | Callbacks with frames, decoded messages, and books |
| **Format** | DoubleZero edge feed, MBO 3.4.0 and TOB 3.3.0 | JSON (see [Wire format](/traders/hyperliquid/wire-format)) | Go types |
| **Order, duplicates, gaps** | You | Handled (2 ms reorder wait) | Handled |
| **Reconnects** | You | Same URL, with backoff | Same URL, with backoff |
| **Order books** | You build them from snapshots and deltas | `-mode book` | `book.Books` |
| **Several feeds at once** | One connection each; merge them yourself | `-feed mbo,mbo-xyz` | `client.SubscribeAll` |
| **Extra hop** | None | A separate process, plus JSON encoding | None, inside your process |
| **Work to start** | The most for MBO, modest for TOB | Install and run | A few calls |

### Next steps

1. **[Quick start (`hlfeed` CLI)](/traders/hyperliquid/quick-start):** Run one example for a feed you own.
2. **[Wire format](/traders/hyperliquid/wire-format):** Binary layouts, including [Quote](/traders/hyperliquid/wire-format#quote) and [OrderExecute](/traders/hyperliquid/wire-format#orderexecute), and the rules for a book that is ready again.
3. **[Troubleshoot](/traders/help/troubleshoot):** Refused handshakes, lag, and resync.
4. **[Benchmark](/traders/benchmark):** Compare arrival time with the public feed on your host.
5. **[Client library](/traders/hyperliquid/client-library):** Go packages, or a direct WebSocket client.
6. **[Multicast receiver](/traders/hyperliquid/multicast-receiver):** Optional. Not required to receive a feed.
