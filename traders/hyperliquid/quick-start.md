---
title: Hyperliquid quick start
description: Install the hlfeed CLI, connect with your feed key, and stream native, HIP-3, and HIP-4 Hyperliquid feeds as JSON lines.
---

# Hyperliquid quick start

The `hlfeed` command-line tool connects to any of the six [Hyperliquid feeds](/traders/hyperliquid/) (or several at once), negotiates compression and authentication automatically, decodes the binary wire format, and writes one JSON object per line to `stdout` (logs go to `stderr`).

<svg viewBox="0 0 1100 248" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="hlfeed reads your mode-600 key file, opens a compressed WebSocket to the selected metro, and writes JSON lines for events or rebuilt order books to stdout" style="width:100%;height:auto;max-width:1100px;display:block;margin:1.5rem auto;">
  <defs>
    <marker id="hl-cli-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
      <path d="M0,0 L10,5 L0,10 L2.2,5 Z" fill="currentColor" fill-opacity="0.55"></path>
    </marker>
  </defs>
  <line x1="332" y1="124" x2="408" y2="124" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#hl-cli-arrow)"></line>
  <text x="370" y="108" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.7" style="text-transform:uppercase">-key-file</text>
  <line x1="708" y1="124" x2="784" y2="124" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#hl-cli-arrow)"></line>
  <text x="746" y="108" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.7" style="text-transform:uppercase">stdout</text>
  <rect x="24" y="48" width="308" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="178" y="84" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">Key file</text>
  <text x="178" y="118" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="18" font-weight="400" letter-spacing="-0.4" fill="currentColor">~/.config/optimum-feed.key</text>
  <text x="178" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">mode 600, one line</text>
  <text x="178" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">copied from Console</text>
  <rect x="408" y="48" width="300" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="558" y="84" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">CLI</text>
  <text x="558" y="118" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">hlfeed</text>
  <text x="558" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">deflate + reorder + decode</text>
  <text x="558" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">nrt · iad · cmh · lhr</text>
  <rect x="784" y="40" width="292" height="168" rx="20" fill="#B87CFF" fill-opacity="0.07" stroke="#B87CFF" stroke-width="2"></rect>
  <text x="930" y="80" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="#B87CFF" style="text-transform:uppercase">JSON lines</text>
  <text x="930" y="116" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">Events or books</text>
  <text x="930" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.78">events: add, cancel, trade, quote</text>
  <text x="930" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">book: top N bid &amp; ask levels</text>
</svg>

## 1. Save your feed key

Copy your `ofk_` key from **Feeds → My feeds and keys** in [Console](https://console.getoptimum.xyz/). If `~/.config/optimum-feed.key` already contains it, skip this step. Otherwise use [Store the key on your host](/traders/authentication#store-the-key-on-your-host), which creates a mode-600 file and does not overwrite a key you already saved.

## 2. Install `hlfeed`

Requires Go 1.27.3 or later:

```bash
go install github.com/getoptimum/hyperliquid-feed/cmd/hlfeed@latest
export PATH="$PATH:$(go env GOPATH)/bin"
```

## 3. Stream market-by-order events

Pick the metro nearest your host (`nrt`, `iad`, `cmh`, or `lhr`):

```bash
hlfeed -feed mbo -metro cmh -key-file ~/.config/optimum-feed.key -symbols BTC,ETH
```

`stderr` logs connection status and tells you while `hlfeed` waits for instrument definitions (which repeat every 30 seconds):

```text
level=INFO msg=subscribing url=wss://turbo-cmh.getoptimum.io/hl-mbo mode=events
level=INFO msg=connected url=wss://turbo-cmh.getoptimum.io/hl-mbo
level=INFO msg="skipping messages until instrument definitions arrive (up to 30 s)"
```

On `stdout`, `block` lines arrive immediately; once definitions land, order events and trades stream as one JSON object per line:

```json
{"type":"block","channel":1,"block":1236449051,"ts":1795766658001015192}
{"type":"instrument","channel":1,"symbol":"BTC","instrument_id":0,"leg1":"BTC","leg2":"USDC","price_exponent":-1,"qty_exponent":-5,"tick_size":"0.1","lot_size":"0.00001"}
{"type":"add","channel":1,"symbol":"BTC","instrument_id":0,"seq":89415997,"order_id":617843541613,"side":"bid","price":"61825.0","qty":"0.00082","flags":1,"ts":1795766670388000000}
{"type":"cancel","channel":1,"symbol":"BTC","instrument_id":0,"seq":89416026,"order_id":617843526243,"reason":1,"ts":1795766670388587330}
{"type":"trade","channel":1,"symbol":"BTC","instrument_id":0,"trade_id":580851382306592,"price":"61826.0","qty":"0.08087","aggressor":"buy","ts":1795766670757000000}
```

In `-mode events` (the default), MBO feeds print `instrument`, `add`, `cancel`, `execute`, `trade`, `reset`, and `block`; TOB feeds print `instrument`, `quote`, and `trade`. `Heartbeat` and `Snapshot*` frames are not printed to `stdout` (missing heartbeat lines do not mean a stalled connection — `hlfeed` tracks liveness internally and logs reconnects to `stderr`). `-symbols` filters per-instrument events, while `block` and channel-wide `status` lines are always printed.

* **Expect:** `msg=connected` on `stderr`, immediate `block` lines on `stdout`, then `instrument` followed by `add`/`cancel`/`execute`/`trade`.
* **If missing:** A local key-file error exits before dialing; HTTP 401/403 means feed, region, key, or connection-limit refusal. If `block` arrives but no events for a symbol, wait up to one 30-second definition cycle and confirm the symbol is listed on that feed — see [Troubleshoot](/traders/help/troubleshoot).
* **Usable when:** You have received the `instrument` definition and live `add`/`cancel`/`execute`/`trade` lines for your symbol (for reconstructed depth, use `-mode book` below).

## 4. Stream rebuilt order books

Use `-mode book` (MBO only) to rebuild full order books from snapshots and deltas and print the top `-depth` price levels per side after every block that changed the instrument:

```bash
hlfeed -feed mbo -metro cmh -key-file ~/.config/optimum-feed.key -mode book -symbols BTC -depth 3
```

Allow up to 30 seconds for both the first snapshot (15-second cycle) and the instrument definition (30-second cycle). Once ready, `hlfeed` emits a `status` line followed by a `book` line on each changing block:

```json
{"type":"status","channel":1,"symbol":"BTC","instrument_id":0,"status":"ready"}
{"type":"book","channel":1,"symbol":"BTC","instrument_id":0,"block":1236448393,"ts":1795766610393166865,"bids":[{"price":"61814.0","qty":"0.12955","orders":1},{"price":"61812.0","qty":"0.16178","orders":1},{"price":"61808.0","qty":"0.25223","orders":1}],"asks":[{"price":"61815.0","qty":"3.14458","orders":14},{"price":"61816.0","qty":"3.76925","orders":9},{"price":"61817.0","qty":"5.48907","orders":18}]}
```

* **Expect:** `{"type":"status",...,"status":"ready"}` followed by `book` lines on each changing block.
* **If missing:** Without `-replay`, wait for both the snapshot cycle (~15 s) and the definition cycle (~30 s). If `"status":"resync"` or `"status":"channel_reset"` appears, frames were lost or the publisher restarted; hold reads until the next `"status":"ready"` — see [Troubleshoot](/traders/help/troubleshoot).
* **Usable when:** `"status":"ready"` has been emitted for the instrument and has not been superseded by `"resync"` or `"channel_reset"`.

## 5. Stream top of book, HIP-3, and HIP-4 markets

Top of book is `-feed tob` (`/hl-tob`):

```bash
hlfeed -feed tob -metro nrt -key-file ~/.config/optimum-feed.key -symbols BTC
```

HIP-3 (trade.xyz) is a separate feed. Pass `mbo-xyz` or `tob-xyz`, and name symbols with the `xyz:` prefix. This is the shape Console prints on **My feeds and keys** when those feeds are active:

```bash
hlfeed -feed tob,tob-xyz -metro nrt -key-file ~/.config/optimum-feed.key -symbols BTC,ETH,xyz:TSLA
```

HIP-4 outcome markets are `mbo-hip4` and `tob-hip4`, from `hlfeed` v0.3.0. Leave out `-symbols` to see every listed outcome:

```bash
hlfeed -feed tob-hip4 -metro nrt -key-file ~/.config/optimum-feed.key
```

HIP-4 symbols start with `#`, so quote them when you filter, for example `-symbols '#N'`. Outcome markets come and go, so replace `#N` with a current symbol from the `instrument` lines that the command above prints. Without the quotes, the shell can treat the rest of the line as a comment.

Full book is `mbo`, `mbo-xyz`, and `mbo-hip4`. Use one depth per market. `mbo` and `tob` of the same market each print every trade.

Example output from `tob` once the instrument definition arrives:

```json
{"type":"instrument","channel":1,"symbol":"BTC","instrument_id":0,"leg1":"BTC","leg2":"USDC","price_exponent":-1,"qty_exponent":-5,"tick_size":"0.1","lot_size":"0.00001"}
{"type":"quote","channel":1,"symbol":"BTC","instrument_id":0,"bid":{"price":"61826.0","qty":"5.67775","orders":25},"ask":{"price":"61827.0","qty":"4.64579","orders":25},"ts":1795766640300790162}
{"type":"trade","channel":1,"symbol":"BTC","instrument_id":0,"trade_id":660144337127107,"price":"61829.0","qty":"0.02588","aggressor":"sell","ts":1795766640974000000}
```

* **Expect:** `instrument` first. Top-of-book feeds (`tob`, `tob-xyz`, `tob-hip4`) then print `quote` (complete top-of-book state, refreshed at least every 15 s) and `trade`. Market-by-order feeds (`mbo`, `mbo-xyz`, `mbo-hip4`) print the order events from step 3 instead of `quote`. HIP-3 lines have `"channel":2` and `xyz:` symbols, and HIP-4 lines have `"channel":3` and `#N` symbols.
* **If missing:** Verify that the feed you passed to `-feed` is active on your key (HTTP 401/403 otherwise), wait up to one 30-second definition cycle, and confirm `xyz:` prefixing for HIP-3 symbols and quoted `#N` for HIP-4 symbols — see [Troubleshoot](/traders/help/troubleshoot).
* **Usable when:** Your symbol's `instrument` has arrived, plus its first `quote` on a top-of-book feed (`bid` or `ask` may be `null` when that side is empty) or live order events on a market-by-order feed.

## Flags reference

| Flag | Default | Description |
| --- | --- | --- |
| `-feed` | `mbo` | Comma-separated feeds: `mbo`, `mbo-xyz`, `mbo-hip4` (full book), `tob`, `tob-xyz`, `tob-hip4` (top of book). `xyz` is trade.xyz HIP-3, and `hip4` is HIP-4 outcome markets |
| `-metro` | *(required)* | Regional metro: `nrt`, `iad`, `cmh`, or `lhr` |
| `-key-file` | *(required)* | Path to a file containing your `ofk_` key on one line |
| `-mode` | `events` | `events` (every decoded message) or `book` (rebuilt books, MBO only) |
| `-depth` | `10` | Price levels per side in `-mode book` |
| `-symbols` | *(all)* | Comma-separated symbols to print, such as `BTC,ETH`, `xyz:TSLA`, or a quoted HIP-4 symbol (`'#N'`) |

When you stop `hlfeed` with Ctrl-C, it prints a summary line to `stderr` with message, frame, malformed, notice, late-frame, duplicate-frame, and reconnect counts.

## Next steps

* [Client library](/traders/hyperliquid/client-library) shows how to consume frames in Go, and a Python example that prints quotes and trades.
* [Wire format](/traders/hyperliquid/wire-format) documents every binary message layout, JSON line type, and which timestamp to use for latency.
* [Troubleshoot](/traders/help/troubleshoot) covers HTTP 400, 401, 403, and 503, and startup timing.
