---
title: Troubleshoot
description: Common connection, compression, authentication, and feed issues across Hyperliquid and Robinhood Chain.
---

# Troubleshoot

Use this page to diagnose handshake refusals, closes, and missing data across all Optimum for Traders feeds.

## Common symptoms

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| **Local key-file error** before connecting (`want one key on one line`, `no such file`, or invalid character) | Missing or unreadable key file, empty file, embedded whitespace, or non-token characters | Verify `~/.config/optimum-feed.key` exists (mode `600`) and holds one `ofk_` key on one line. `hlfeed` and Go's `client.ReadKeyFile` trim leading/trailing whitespace (including a trailing newline) and reject empty files or embedded whitespace locally before dialing; other clients may handle whitespace differently |
| **HTTP 400** at connect (`ErrCompressionRequired`) | Client did not offer `permessage-deflate` with `server_no_context_takeover` (15-bit window) | Enable per-message deflate in your WebSocket library, or rebuild `tn-edge-recv` from commit `8d67830` or later |
| **HTTP 401** or **403** at connect (`ErrKeyRejected`) | Missing or wrong key, key rotated or revoked, expired plan, feed or metro region not active on your account, or the live connection limit for this feed is already full (counted across every region) | See [HTTP 401 or 403](#401) |
| **HTTP 404** at connect | Wrong URL path | Use `/hl-mbo`, `/hl-mbo-xyz`, `/hl-mbo-hip4`, `/hl-tob`, `/hl-tob-xyz`, `/hl-tob-hip4`, or `/rh`. See [Endpoints](/traders/endpoints) |
| **HTTP 426** at connect | Plain HTTP request instead of a WebSocket upgrade | Connect with a WebSocket client using `wss://` |
| **HTTP 503** at connect | The regional server temporarily has no healthy upstream for that feed | Retry with backoff, or connect to another region (`nrt`, `iad`, `cmh`, `lhr`) |
| `ErrNotSelected` | A proxy or load balancer stripped `Sec-WebSocket-Protocol` | Check intermediate proxies, or test with `Authorization: Bearer <key>` |
| Connection times out | Outbound TCP 443 blocked | Allow outbound TCP 443 to `turbo-{nrt,iad,cmh,lhr}.getoptimum.io` |
| Socket closes with **WS 1001** | The server is draining or being replaced | Reconnect automatically with backoff |
| Socket closes with **WS 1008** | Your key was rotated, revoked, or your plan expired | Check **Feeds → My feeds and keys** and **Account → Billing** in Console |
| `no message for 5s`, then reconnect | Network path stalled (Hyperliquid sends a heartbeat after 1 second of silence) | Check local network health, or fail over to another region |
| No Hyperliquid events printed for a symbol for up to 30 seconds | Instrument definitions repeat on a 30-second cycle, and `hlfeed` waits for a symbol's definition before printing it | Wait up to 30 seconds after connecting; confirm the symbol is listed on that feed (spot `@N` markets are not carried). For HIP-4, run `hlfeed` without `-symbols` to see the current symbols in the `instrument` lines, then quote the one you want: `-symbols '#N'` |
| No Hyperliquid books printed in `-mode book` for up to 30 seconds | Books need both the first snapshot (15-second cycle) and the instrument definition (30-second cycle) | Wait up to 30 seconds after connecting for `"status":"ready"` |
| `status: "resync"` lines in `hlfeed -mode book` | Frames were lost or the publisher reset an instrument | See [Resync](#resync) |
| Text frame `{"type":"lag",…}` arrives | Your client fell behind the endpoint's send buffer and messages were skipped | See [Lag](#lag) |
| `tn-edge-recv` metrics rise, but multicast consumer sees nothing | Consumer joined the wrong multicast group/port or did not bind to `tn0` | Verify groups and ports against [The feeds](/traders/hyperliquid/), confirm `tn0` is up (`ip link show tn0`), and verify routes |

## HTTP 401 or 403 {#401}

HTTP 401 and HTTP 403 are the same refusal. The response does not say which check failed. Open **Feeds → My feeds and keys** in [Console](https://console.getoptimum.xyz/), verify the feed is active, close any standby connection you are not using, and confirm your key matches Console. Never paste a key in a support ticket.

On 2026-12-29 an authorized Global key received `/rh`, `/hl-tob`, `/hl-mbo`, `/hl-tob-xyz`, and `/hl-mbo-xyz` at `nrt`, `iad`, `cmh`, and `lhr`. That check did not cover HIP-4. Console **My feeds** currently lists Tokyo, Ohio, and Washington, D.C. The Store card for Robinhood Chain can still say **Tokyo**. Use the hostname on [Endpoints](/traders/endpoints).

## Lag {#lag}

A text frame `{"type":"lag",…}` means your client fell behind the endpoint's send buffer and messages were skipped. Speed up the consumer loop or decouple decoding from socket reads. On a Hyperliquid MBO feed, rebuild books from the next snapshot. On Robinhood Chain, the notice uses that relay's own counters, not chain `sequenceNumber` values; see [Continuity, reconnects, and gaps](/traders/robinhood-chain/messages#continuity).

## Resync {#resync}

`status: "resync"` in `hlfeed -mode book` means frames were lost or the publisher reset an instrument. Snapshots arrive on a roughly 15-second cycle. Recovery can take longer if that snapshot fails validation or the following deltas do not replay consecutively. Hold reads until the `"ready"` line. The rebuild rules are in [Wire format](/traders/hyperliquid/wire-format#5-behavior-and-order-book-rebuild-rules).

## Support

If the issue persists, contact your Optimum representative with:

* the regional hostname and feed path you connected to
* the UTC timestamp and exact HTTP status or WebSocket close code
* for `hlfeed` or `tn-edge-recv`, the `stderr` log lines or `/metrics` output (never include your `ofk_` key)
