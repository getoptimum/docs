---
title: Hyperliquid quick start
description: Install the hlfeed CLI, connect with your feed key, and stream one Hyperliquid feed you own as JSON lines.
---

# Hyperliquid quick start

The `hlfeed` command-line tool connects to a [Hyperliquid feed](/traders/hyperliquid/), negotiates compression and authentication, decodes the binary wire format, and writes one JSON object per line to `stdout` (logs go to `stderr`).

## 1. Save your feed key

Copy your `ofk_` key from **Feeds → My feeds and keys** in [Console](https://console.getoptimum.xyz/). If `~/.config/optimum-feed.key` already contains it, skip this step. Otherwise use [Store the key on your host](/traders/authentication#store-the-key-on-your-host), which creates a mode-600 file and does not overwrite a key you already saved.

## 2. Install `hlfeed`

Requires Go 1.27.3 or later:

```bash
go install github.com/getoptimum/hyperliquid-feed/cmd/hlfeed@latest
export PATH="$PATH:$(go env GOPATH)/bin"
```

Pick the metro nearest your host (`nrt`, `iad`, `cmh`, or `lhr`). `hlfeed -h` in v0.3.2 still describes `lhr` as not generally available. The hostname is `turbo-lhr.getoptimum.io`; see [Endpoints](/traders/endpoints).

## Run one example for a feed you own

Each command below uses one `-feed` value. It succeeds only when that plan is active on your key. A top-of-book path does not need market-by-order, and it does not use `-mode book`.

`-symbols` filters what `hlfeed` prints. It does not change the subscription. `block` and channel-wide `status` lines still print. `-mode book` rebuilds books and works only on `mbo`, `mbo-xyz`, and `mbo-hip4`.

The mapping from Store plan to command:

| Store plan | Path | `-feed` | Symbol | First usable output |
| --- | --- | --- | --- | --- |
| Native Perps (Market by Order) | `/hl-mbo` | `mbo` | `BTC` | `instrument`, then `add` / `cancel` / `execute` / `trade` |
| Native Perps (Top of Book & Trades) | `/hl-tob` | `tob` | `BTC` | `instrument`, then `quote` and `trade` |
| HIP-3 Markets (Market by Order) | `/hl-mbo-xyz` | `mbo-xyz` | `xyz:TSLA` | channel `2` `instrument`, then order events |
| HIP-3 Markets (Top of Book & Trades) | `/hl-tob-xyz` | `tob-xyz` | `xyz:TSLA` | channel `2` `instrument`, then `quote` and `trade` |
| HIP-4 Outcome Markets (Market by Order) | `/hl-mbo-hip4` | `mbo-hip4` | quoted `#N` | channel `3` `instrument`, then order events |
| HIP-4 Outcome Markets (Top of Book & Trades) | `/hl-tob-hip4` | `tob-hip4` | quoted `#N` | channel `3` `instrument`, then `quote` and `trade` |

One key opens every feed active on the account. A feed that is not active is refused with HTTP 401 or 403.

<span id="3-stream-market-by-order-events"></span>

### Market by order {#market-by-order}

Native perpetuals, full book:

```bash
hlfeed -feed mbo -metro cmh -key-file ~/.config/optimum-feed.key -symbols BTC,ETH
```

`stderr` logs connection status and tells you while `hlfeed` waits for instrument definitions (which repeat every 30 seconds):

```text
level=INFO msg=subscribing url=wss://turbo-cmh.getoptimum.io/hl-mbo mode=events
level=INFO msg=connected url=wss://turbo-cmh.getoptimum.io/hl-mbo
level=INFO msg="skipping messages until instrument definitions arrive (up to 30 s)"
```

On `stdout`, `block` lines arrive immediately. Once definitions land, order events and trades stream as one JSON object per line:

```json
{"type":"block","channel":1,"block":1236449051,"ts":1795766658001015192}
{"type":"instrument","channel":1,"symbol":"BTC","instrument_id":0,"leg1":"BTC","leg2":"USDC","price_exponent":-1,"qty_exponent":-5,"tick_size":"0.1","lot_size":"0.00001"}
{"type":"add","channel":1,"symbol":"BTC","instrument_id":0,"seq":89415997,"order_id":617843541613,"side":"bid","price":"61825.0","qty":"0.00082","flags":1,"ts":1795766670388000000}
{"type":"cancel","channel":1,"symbol":"BTC","instrument_id":0,"seq":89416026,"order_id":617843526243,"reason":1,"ts":1795766670388587330}
{"type":"trade","channel":1,"symbol":"BTC","instrument_id":0,"trade_id":580851382306592,"price":"61826.0","qty":"0.08087","aggressor":"buy","ts":1795766670757000000}
```

In `-mode events` (the default), MBO feeds print `instrument`, `add`, `cancel`, `execute`, `trade`, `reset`, and `block`. `Heartbeat` and `Snapshot*` frames are not printed to `stdout`. Missing heartbeat lines do not mean a stalled connection: `hlfeed` tracks liveness and logs reconnects to `stderr`.

* **Expect:** `msg=connected` on `stderr`, immediate `block` lines on `stdout`, then `instrument` followed by `add` / `cancel` / `execute` / `trade`.
* **If missing:** A local key-file error exits before dialing. HTTP 401/403 means feed, region, key, or connection-limit refusal. If `block` arrives but no events for a symbol, wait up to one 30-second definition cycle and confirm the symbol is listed on that feed. See [Troubleshoot](/traders/help/troubleshoot).
* **Usable when:** You have received the `instrument` definition and live order events for your symbol.

<span id="4-stream-rebuilt-order-books"></span>

#### Rebuilt books

Use `-mode book` only on an MBO feed, after the events example works:

```bash
hlfeed -feed mbo -metro cmh -key-file ~/.config/optimum-feed.key -mode book -symbols BTC -depth 3
```

Allow up to 30 seconds for both the first snapshot (15-second cycle) and the instrument definition (30-second cycle). Once ready, `hlfeed` emits a `status` line followed by a `book` line on each changing block:

```json
{"type":"status","channel":1,"symbol":"BTC","instrument_id":0,"status":"ready"}
{"type":"book","channel":1,"symbol":"BTC","instrument_id":0,"block":1236448393,"ts":1795766610393166865,"bids":[{"price":"61814.0","qty":"0.12955","orders":1},{"price":"61812.0","qty":"0.16178","orders":1},{"price":"61808.0","qty":"0.25223","orders":1}],"asks":[{"price":"61815.0","qty":"3.14458","orders":14},{"price":"61816.0","qty":"3.76925","orders":9},{"price":"61817.0","qty":"5.48907","orders":18}]}
```

* **Expect:** `{"type":"status",...,"status":"ready"}` followed by `book` lines on each changing block.
* **If missing:** Without `-replay`, wait for both the snapshot cycle (~15 s) and the definition cycle (~30 s). If `"status":"resync"` or `"status":"channel_reset"` appears, hold reads until the next `"status":"ready"`. See [Resync](/traders/help/troubleshoot#resync).
* **Usable when:** `"status":"ready"` has been emitted for the instrument and has not been superseded by `"resync"` or `"channel_reset"`.

<span id="5-stream-top-of-book-hip-3-and-hip-4-markets"></span>

### Top of book {#top-of-book}

Best bid and offer (BBO) is top of book (TOB). Native perpetuals:

```bash
hlfeed -feed tob -metro nrt -key-file ~/.config/optimum-feed.key -symbols BTC
```

Example output once the instrument definition arrives:

```json
{"type":"instrument","channel":1,"symbol":"BTC","instrument_id":0,"leg1":"BTC","leg2":"USDC","price_exponent":-1,"qty_exponent":-5,"tick_size":"0.1","lot_size":"0.00001"}
{"type":"quote","channel":1,"symbol":"BTC","instrument_id":0,"bid":{"price":"61826.0","qty":"5.67775","orders":25},"ask":{"price":"61827.0","qty":"4.64579","orders":25},"ts":1795766640300790162}
{"type":"trade","channel":1,"symbol":"BTC","instrument_id":0,"trade_id":660144337127107,"price":"61829.0","qty":"0.02588","aggressor":"sell","ts":1795766640974000000}
```

* **Expect:** `instrument`, then `quote` (complete top-of-book state, refreshed at least every 15 s) and `trade`. `bid` or `ask` may be `null` when that side is empty.
* **If missing:** Confirm `/hl-tob` is active on the key, wait up to one 30-second definition cycle, and see [Troubleshoot](/traders/help/troubleshoot).
* **Usable when:** The symbol's `instrument` and first `quote` have arrived.

### HIP-3 market by order

trade.xyz only. Name the symbol with the `xyz:` prefix:

```bash
hlfeed -feed mbo-xyz -metro nrt -key-file ~/.config/optimum-feed.key -symbols xyz:TSLA
```

HIP-3 lines use `"channel":2` and `xyz:` symbols. The first usable output is the `instrument` line, then order events for `xyz:TSLA`.

### HIP-3 top of book

```bash
hlfeed -feed tob-xyz -metro nrt -key-file ~/.config/optimum-feed.key -symbols xyz:TSLA
```

The first usable output is the channel `2` `instrument` line, then `quote` and `trade` for `xyz:TSLA`.

### HIP-4 market by order

```bash
hlfeed -feed mbo-hip4 -metro nrt -key-file ~/.config/optimum-feed.key
```

Leave out `-symbols` first, so the `instrument` lines show the current `#N` symbols. Then quote one: `-symbols '#N'`. Without the quotes, the shell can treat the rest of the line as a comment. HIP-4 lines use `"channel":3`.

### HIP-4 top of book

```bash
hlfeed -feed tob-hip4 -metro nrt -key-file ~/.config/optimum-feed.key
```

Same symbol rule: read a current `#N` from the `instrument` lines, then quote it.

## Several feeds at once

Run this only after each feed in the list works on its own:

```bash
hlfeed -feed tob,tob-xyz -metro nrt -key-file ~/.config/optimum-feed.key -symbols BTC,xyz:TSLA
```

`mbo` and `tob` of the same market each print every trade, so a combined run prints those trades twice. Use one depth per market when you do not want that duplicate.

`hlfeed` opens one connection per `-feed` value through `client.SubscribeAll`. A terminal error on one feed, including HTTP 401 or 403, stops the other feeds in that process. Start a feed you do not own only after it is active on the key.

## Flags reference

| Flag | Default | Description |
| --- | --- | --- |
| `-feed` | `mbo` | Comma-separated feeds: `mbo`, `mbo-xyz`, `mbo-hip4` (full book), `tob`, `tob-xyz`, `tob-hip4` (top of book). `xyz` is trade.xyz HIP-3, and `hip4` is HIP-4 outcome markets |
| `-metro` | *(required)* | Regional metro: `nrt`, `iad`, `cmh`, or `lhr` |
| `-key-file` | *(required)* | Path to a file containing your `ofk_` key on one line |
| `-mode` | `events` | `events` prints `instrument`, `add`, `cancel`, `execute`, `trade`, `reset`, and `block` on MBO, or `instrument`, `quote`, and `trade` on TOB. `book` rebuilds books and is MBO only |
| `-depth` | `10` | Price levels per side in `-mode book` |
| `-symbols` | *(all)* | Output filter. Comma-separated symbols to print, such as `BTC,ETH`, `xyz:TSLA`, or a quoted HIP-4 symbol (`'#N'`) |

When you stop `hlfeed` with Ctrl-C, it prints a summary line to `stderr` with message, frame, malformed, notice, late-frame, duplicate-frame, and reconnect counts.

## Next steps

* [Wire format](/traders/hyperliquid/wire-format) documents every binary message layout, including [Quote](/traders/hyperliquid/wire-format#quote) and [OrderExecute](/traders/hyperliquid/wire-format#orderexecute).
* [Troubleshoot](/traders/help/troubleshoot) covers HTTP 400, [401](/traders/help/troubleshoot#401), [lag](/traders/help/troubleshoot#lag), and [resync](/traders/help/troubleshoot#resync).
* [Benchmark](/traders/benchmark) compares arrival time with the public feed on your host.
* [Client library](/traders/hyperliquid/client-library) shows how to consume frames in Go, and a Python example that prints quotes and trades.
