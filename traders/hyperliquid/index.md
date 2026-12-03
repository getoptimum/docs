---
title: Hyperliquid feeds
description: Hyperliquid Level 4 (L4) full order book (market-by-order) and Level 1 (L1) top-of-book market data feeds for native perpetuals and trade.xyz HIP-3 markets.
---

# Hyperliquid feeds

Optimum for Traders delivers four Hyperliquid market data feeds over four WebSocket paths — split by depth (Level 4 / L4 full order book vs. Level 1 / L1 top of book) and market (Hyperliquid native perpetuals vs. `trade.xyz` HIP-3 perpetuals): `/hl-mbo`, `/hl-mbo-xyz`, `/hl-tob`, and `/hl-tob-xyz`.

<svg viewBox="0 0 1100 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="One feed key opens up to four Hyperliquid paths: /hl-mbo and /hl-mbo-xyz for market-by-order on native and trade.xyz HIP-3 perpetuals, and /hl-tob and /hl-tob-xyz for top-of-book quotes and trades" style="width:100%;height:auto;max-width:1100px;display:block;margin:1.5rem auto;">
  <defs>
    <marker id="hl-paths-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
      <path d="M0,0 L10,5 L0,10 L2.2,5 Z" fill="currentColor" fill-opacity="0.55"></path>
    </marker>
  </defs>
  <line x1="352" y1="136" x2="548" y2="90" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#hl-paths-arrow)"></line>
  <text x="444" y="96" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.7" style="text-transform:uppercase">/hl-mbo(-xyz)</text>
  <line x1="352" y1="184" x2="548" y2="230" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#hl-paths-arrow)"></line>
  <text x="444" y="226" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.7" style="text-transform:uppercase">/hl-tob(-xyz)</text>
  <rect x="24" y="84" width="328" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="188" y="120" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">Same regional endpoint</text>
  <text x="188" y="154" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">One feed key</text>
  <text x="188" y="186" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">wss://turbo-&lt;metro&gt;.getoptimum.io</text>
  <text x="188" y="208" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">one socket per feed path</text>
  <rect x="548" y="20" width="528" height="132" rx="20" fill="#B87CFF" fill-opacity="0.07" stroke="#B87CFF" stroke-width="2"></rect>
  <text x="812" y="56" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="#B87CFF" style="text-transform:uppercase">Full order book (L4) · /hl-mbo &amp; /hl-mbo-xyz</text>
  <text x="812" y="90" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">hyper-hl-mbo &amp; hyper-xyz-mbo</text>
  <text x="812" y="122" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.78">every add, cancel, execute, trade, and 15 s book snapshot</text>
  <rect x="548" y="168" width="528" height="132" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="812" y="204" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">Top of book (L1) · /hl-tob &amp; /hl-tob-xyz</text>
  <text x="812" y="238" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">hyper-hl-tob &amp; hyper-xyz-tob</text>
  <text x="812" y="270" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">best bid and offer after each block, plus trades</text>
</svg>

## The feeds

| Feed code | WebSocket path | Contents | Format | Channel | Source ID | Multicast group (optional) | Multicast ports |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `hyper-hl-mbo` | `/hl-mbo` | Hyperliquid native perps, every order | Market-by-order v3.4.0 | 1 | 1 | `233.84.178.28` | 20010 mktdata, 20011 refdata, 20012 snapshot |
| `hyper-xyz-mbo` | `/hl-mbo-xyz` | `trade.xyz` HIP-3 perps (`xyz:*`), every order | Market-by-order v3.4.0 | 2 | 7 | `233.84.178.30` | 20110 mktdata, 20111 refdata, 20112 snapshot |
| `hyper-hl-tob` | `/hl-tob` | Hyperliquid native perps, best bid and ask | Top-of-book v3.3.0 | 1 | 1 | `233.84.178.27` | 20000 mktdata, 20001 refdata |
| `hyper-xyz-tob` | `/hl-tob-xyz` | `trade.xyz` HIP-3 perps (`xyz:*`), best bid and ask | Top-of-book v3.3.0 | 2 | 7 | `233.84.178.29` | 20100 mktdata, 20101 refdata |

Spot (`@N`) markets and other builder DEXes are not carried.

In [Console](https://console.getoptimum.xyz/), each feed is available individually by region (**Americas**, **Tokyo**, or **Global**), or together as the **All four feeds** bundle. One `ofk_` key opens every feed active on your account.

::: info During the `trade.xyz` transition
`/hl-mbo` and `/hl-tob` still carry `trade.xyz` frames while customers migrate to `/hl-mbo-xyz` and `/hl-tob-xyz`. If you connect directly to both a native path and its `-xyz` path at the same time, drop duplicate `trade.xyz` frames by `(frame magic, channel, port, Sequence Number)`.
:::

## What the feeds carry

The feeds are built from an Optimum Hyperliquid node in Tokyo. Every order event Hyperliquid's chain produces is published block by block, as soon as the node has the complete block.

* **Instruments:** Every listed perpetual on Hyperliquid's native exchange (`hyper-hl-*`), and every listed `trade.xyz` HIP-3 perpetual (`hyper-xyz-*`, `xyz:*` symbols). Delisted coins are omitted. When a coin is listed or delisted, the instrument set changes and the `Manifest Seq` in `ManifestSummary` advances.
* **Full order book — Level 4 / L4 (`/hl-mbo`, `/hl-mbo-xyz`):** Carries every resting order: an `OrderAdd` when an order rests on the book, an `OrderCancel` when it leaves without trading, and an `OrderExecute` for each fill against it, each with Hyperliquid's order ID. Each trade also produces one `Trade`. A `BatchBoundary` closes each Hyperliquid block. Because the format has no modify message, an in-place size change is sent as `OrderCancel` (reason `0`, Unknown) followed by `OrderAdd` with the same order ID and the new size. The snapshot port sends every instrument's full book in a 15-second cycle so a new subscriber (or one that lost a frame) can build or repair its books.
* **Top of book — Level 1 / L1 (`/hl-tob`, `/hl-tob-xyz`):** Sends, after each Hyperliquid block, one `Quote` for every instrument whose best bid or ask changed (price, size, or order count), with both sides in full. Each trade produces one `Trade` on the same port. There is no snapshot port: an instrument's first `Quote` is its complete state, and every instrument is resent at least every 15 seconds.
* **Not sent:** Liquidation annotations (`Liquidation`, `0x08`). A liquidation's fills still arrive as ordinary executions and trades.

## Ways to consume

The endpoint is open to any WebSocket client, but the wire payload is compressed binary frames in the DoubleZero edge feed format (MBO 3.4.0, TOB 3.3.0). You need a decoder — either Optimum's [`hyperliquid-feed`](https://github.com/getoptimum/hyperliquid-feed) (`hlfeed` CLI or Go packages) or your own.

* **Without the client:** Connect to `wss://turbo-<metro>.getoptimum.io/<feed>`, send your key as the subprotocol `bearer.<key>`, and offer `permessage-deflate`. You decode the binary frames yourself in any language and handle sequencing, duplicates, reconnects, and (for MBO) rebuilding books from snapshots.
* **With the client:** `hlfeed` prints every message, or rebuilt order books, as JSON lines, and the Go packages (`client`, `wire`, `book`) do the same inside a Go program. Both handle the compression handshake, reconnecting with backoff, putting frames back in order, dropping duplicates, and building books.
* **Which to pick:** Go direct if you already decode this format, write in a language other than Go, or want frames inside your own engine with no extra process. Use `hlfeed` to get running in minutes or to pipe JSON into your own tools. Use the Go packages if your system is in Go. Top of book is easy to read directly; full order book is where the client saves the most work.

### The three ways in

| | Direct to the endpoint | `hlfeed` CLI | Go packages |
| --- | --- | --- | --- |
| **Language** | Any: C++, Rust, Python, Java… | Any (reads JSON lines) | Go |
| **What you get** | Raw binary frames | JSON lines: every message, or books per block | Callbacks with frames, decoded messages, and books |
| **Format** | DoubleZero edge feed, MBO 3.4.0 and TOB 3.3.0 | JSON (see [Wire format](/traders/hyperliquid/wire-format)) | Go types |
| **Order, duplicates, gaps** | You | Handled (2 ms reorder wait) | Handled |
| **Reconnects** | You | Handled, with backoff | Handled, with backoff |
| **Order books** | You build them from snapshots and deltas | `-mode book` | `book.Books` |
| **Several feeds at once** | One connection each; merge them yourself | `-feed mbo,mbo-xyz` | `client.SubscribeAll` |
| **Extra hop** | None | A separate process, plus JSON encoding | None, inside your process |
| **Work to start** | The most for MBO, modest for TOB | Install and run | A few calls |

### Next steps

1. **[Quick start (`hlfeed` CLI)](/traders/hyperliquid/quick-start):** Fastest way to verify your key and stream JSON lines or rebuilt order books in a terminal.
2. **[Client library and direct WebSocket](/traders/hyperliquid/client-library):** Embed the Go `client`, `wire`, and `book` packages in your own process, or review the full checklist for connecting directly with any WebSocket client.
3. **[Multicast receiver](/traders/hyperliquid/multicast-receiver):** Optional Linux daemon (`tn-edge-recv`) that re-emits unmodified frames as local UDP multicast on `tn0`.
4. **[Wire format](/traders/hyperliquid/wire-format):** Complete binary and JSON-line reference for building a decoder in any language.
