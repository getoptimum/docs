---
title: Client library and direct WebSocket
description: Consume Hyperliquid feeds in Go using client, wire, and book packages, or connect directly with any WebSocket library.
---

# Client library and direct WebSocket

To decode Hyperliquid feeds inside your own process without local multicast, use the Go library (`github.com/getoptimum/hyperliquid-feed`) or connect directly with any WebSocket client that supports `permessage-deflate`.

Each binary WebSocket message is a container holding one or more frames packed back to back. Each frame is prefixed by a 1-byte port and a 2-byte little-endian length.

<svg viewBox="0 0 1100 248" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A compressed binary WebSocket message unpacks into container entries of 1-byte port and 2-byte length, each followed by one binary frame of up to 1232 bytes" style="width:100%;height:auto;max-width:1100px;display:block;margin:1.5rem auto;">
  <defs>
    <marker id="hl-cont-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
      <path d="M0,0 L10,5 L0,10 L2.2,5 Z" fill="currentColor" fill-opacity="0.55"></path>
    </marker>
  </defs>
  <line x1="332" y1="124" x2="408" y2="124" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#hl-cont-arrow)"></line>
  <text x="370" y="108" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.7" style="text-transform:uppercase">inflate</text>
  <line x1="708" y1="124" x2="784" y2="124" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#hl-cont-arrow)"></line>
  <text x="746" y="108" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.7" style="text-transform:uppercase">split</text>
  <rect x="24" y="48" width="308" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="178" y="84" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">WebSocket message</text>
  <text x="178" y="118" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">Binary frame</text>
  <text x="178" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">permessage-deflate</text>
  <text x="178" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">text frame = lag notice</text>
  <rect x="408" y="48" width="300" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="558" y="84" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">Container entry</text>
  <text x="558" y="118" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">u8 port + u16 len</text>
  <text x="558" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">0 mkt · 1 ref · 2 snap</text>
  <text x="558" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">len 24..1232 (LE)</text>
  <rect x="784" y="40" width="292" height="168" rx="20" fill="#B87CFF" fill-opacity="0.07" stroke="#B87CFF" stroke-width="2"></rect>
  <text x="930" y="80" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="#B87CFF" style="text-transform:uppercase">Your handler</text>
  <text x="930" y="116" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">Decoded frames</text>
  <text x="930" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.78">24-byte header + msgs</text>
  <text x="930" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.55">0x4444 MBO · 0x445A TOB</text>
</svg>

## Go client library

`github.com/getoptimum/hyperliquid-feed` exports three packages:

* `client` — connects with `bearer.<key>` and `permessage-deflate`, reconnects with backoff, reorders out-of-order frames (`ReorderWait` 2 ms default), and drops duplicates.
* `wire` — parses containers, frames, and every message type, and formats scaled prices and quantities with `wire.Scale`.
* `book` — rebuilds order books from MBO snapshots and deltas and exposes aggregated price levels via `Instrument.Levels(depth)`.

Requires Go 1.27.3 or later, same as `hlfeed`. `@latest` follows the current release, so a newer tag is picked up without editing this page. In an empty directory:

```bash
go mod init example.com/hlfeed-demo
go get github.com/getoptimum/hyperliquid-feed@latest
```

This program compiles as-is. It reads the key file, connects to native market-by-order in Ohio, and prints when the first frame arrives. A malformed frame is skipped. Returning an error from `OnFrame` ends `Subscribe`.

```go
package main

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/getoptimum/hyperliquid-feed/client"
	"github.com/getoptimum/hyperliquid-feed/wire"
)

func main() {
	key, err := client.ReadKeyFile(os.ExpandEnv("$HOME/.config/optimum-feed.key"))
	if err != nil {
		log.Fatal(err)
	}
	url, err := client.Endpoint("cmh", "mbo")
	if err != nil {
		log.Fatal(err)
	}
	var frames int
	err = client.Subscribe(context.Background(), client.Options{
		URL: url,
		Key: key,
		OnFrame: func(port wire.Port, frame []byte) error {
			if _, _, err := wire.ParseFrame(frame); err != nil {
				return nil
			}
			frames++
			if frames == 1 {
				fmt.Println("first frame on", port)
			}
			return nil
		},
	})
	if err != nil {
		log.Fatal(err)
	}
}
```

To rebuild books, pass `book.New` a value that implements every method of `book.Listener`. Read levels in `Boundary`, and only for an instrument whose status is `book.Ready`. The `frame` slice is valid only during `OnFrame`.

```go
package main

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/getoptimum/hyperliquid-feed/book"
	"github.com/getoptimum/hyperliquid-feed/client"
	"github.com/getoptimum/hyperliquid-feed/wire"
)

type listener struct{ books *book.Books }

func (listener) Definition(uint8, *book.Instrument)          {}
func (listener) Rebaseline(uint8, *book.Instrument)          {}
func (listener) Clear(uint8, *book.Instrument)               {}
func (listener) Change(uint8, *book.Instrument, book.Change) {}
func (listener) Reset(uint8)                                 {}
func (listener) Trade(uint8, wire.Trade)                     {}
func (listener) FrameEnd(uint8)                              {}

func (l listener) Boundary(ch uint8, _ wire.BatchBoundary) {
	l.books.Each(func(c uint8, inst *book.Instrument) {
		if c != ch || inst.Status != book.Ready || inst.Def == nil {
			return
		}
		bids, asks := inst.Levels(1)
		fmt.Println(wire.Text(inst.Def.Symbol[:]), "bids", len(bids), "asks", len(asks))
	})
}

func main() {
	key, err := client.ReadKeyFile(os.ExpandEnv("$HOME/.config/optimum-feed.key"))
	if err != nil {
		log.Fatal(err)
	}
	url, err := client.Endpoint("cmh", "mbo")
	if err != nil {
		log.Fatal(err)
	}
	lis := &listener{}
	lis.books = book.New(lis)
	err = client.Subscribe(context.Background(), client.Options{
		URL: url,
		Key: key,
		OnFrame: func(port wire.Port, frame []byte) error {
			_ = lis.books.Frame(port, frame)
			return nil
		},
	})
	if err != nil {
		log.Fatal(err)
	}
}
```

### Key behaviors of `client.Subscribe`

* **Automatic reconnect:** Redials the same URL with exponential backoff on a network drop, HTTP 503, or 5 seconds of silence. It does not open another metro. After the socket returns, apply the [recovery rules](/traders/hyperliquid/wire-format#5-behavior-and-order-book-rebuild-rules) to the frames that follow. A reconnect does not make a book ready.
* **Multiple feeds:** `client.SubscribeAll` runs several feeds at once (for example `mbo` and `mbo-xyz`) inside one process. It is not a list of fallback URLs. When one feed's `Subscribe` returns, the others are stopped.
* **Fatal handshake errors return immediately:** `ErrCompressionRequired` (HTTP 400), `ErrKeyRejected` (HTTP 401/403), `ErrNotSelected` (subprotocol stripped), and `ErrInvalidKey` do not loop. A dropped socket is not one of these.
* **Frame buffer lifetime:** The `frame` slice passed to `OnFrame` is only valid during the callback; copy it if you retain it across calls.
* **Reading consistent books:** Read `Instrument.Levels(depth)` inside `Listener.Boundary`, at the end of each Hyperliquid block, rather than mid-block.
* **Manual decoding:** Call `wire.ParseFrame` (MBO) or `wire.ParseFrameAs(wire.MagicTOB, frame)`, then iterate with `wire.NextMessage` and the `wire.Decode*` functions.

## Connecting directly with your own WebSocket client

Any WebSocket client can connect to `wss://turbo-<metro>.getoptimum.io/<feed>` and read the binary frames, without installing `hyperliquid-feed`. Going direct makes sense if your stack already decodes the DoubleZero edge feed format, you write in a language other than Go (C++, Rust, Python, Java), you want full control over buffering, threading, and timestamps with no extra process, or you only need top-of-book quotes (which resend every ~15 s and need no book rebuild).

### What you write vs. what the client does

| | Connect & auth | Decompress | Split containers | Order & dedup | Same-URL reconnect | Another metro | Decode messages | Rebuild books (MBO) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Direct, MBO** | You write it | You write it | You write it | You write it | You write it | You open the next URL | You write it | You write it |
| **Direct, TOB** | You write it | You write it | You write it | You write it | You write it | You open the next URL | You write it | Not needed |
| **`hlfeed` CLI** | Done | Done | Done | Done | Done, that `-metro` | You start it again with the other metro | Done | Done |
| **Go packages** | Done | Done | Done | Done | Done, that `URL` | You pass the other URL | Done | Done |

`hlfeed -metro` and `client.Endpoint` each take one metro. `SubscribeAll` does not try the next URL when the first fails. The optional [multicast receiver](/traders/hyperliquid/multicast-receiver) is the client that walks a list of URLs for one feed: repeat that feed's URL flag. A URL you have not opened does not use a connection. A second socket you leave connected is a live standby, and it uses one connection of that feed's limit the whole time. See [Failover](/traders/endpoints#failover).

### What going direct takes

Everything below is specified in full in [Wire format](/traders/hyperliquid/wire-format). Work through this checklist when writing a direct client:

1. **Endpoint:** `wss://turbo-<metro>.getoptimum.io/<feed>`. Metros: `nrt` (Tokyo), `cmh` (Ohio), `iad` (Washington, D.C.), and `lhr` (London). `client.Endpoint` accepts `lhr`. The v0.3.2 comment still describes London as not generally available; the hostname check is on [Endpoints](/traders/endpoints). Feeds: `hl-mbo` and `hl-tob` (native perps), `hl-mbo-xyz` and `hl-tob-xyz` (trade.xyz HIP-3), `hl-mbo-hip4` and `hl-tob-hip4` (HIP-4 outcome markets). Each feed is its own connection; one key can hold several.
2. **Key:** Offered as the subprotocol `bearer.<key>`. A wrong key, one not enabled for the feed, a metro the plan does not cover, or a live connection limit already full returns HTTP 401 or HTTP 403, with no reason given. Either code is the same refusal. The limit is per feed, across every region.
3. **Compression:** Offer `permessage-deflate` with no context takeover (`server_no_context_takeover`, 15-bit window). A client that does not offer it gets HTTP 400.
4. **Messages:** Binary, up to about 60 KB (allow at least 1 MiB). Each is a container of frames: `u8 port`, `u16 length`, `frame`, little-endian, with lengths `24` to `1232`. If any length or port is invalid, discard the whole message. A text message is a JSON notice (`{"type":"lag",…}`) that the server skipped a client that fell behind.
5. **Sequencing and identity:** Frame Sequence Numbers run per `(channel, port)` within one feed, or per `(magic, channel, port)` if one consumer merges MBO (`0x4444`) and TOB (`0x445A`) — equal sequence numbers across MBO and TOB are not duplicates. Key instrument state by `(channel, instrument_id)`, not `instrument_id` alone. The server forwards the first copy of each message to arrive over several paths, so frames can overtake each other; drop duplicates and hold an early frame for a few milliseconds before treating missing ones as lost.
6. **Sessions:** A new `Reset Count` means the publisher restarted: discard that channel's books, sequence numbers, and open snapshots, and start over. Drop late stragglers from the replaced session (different `Reset Count` with `Send Timestamp` at most 1 second before the current session's first frame) rather than treating them as a new session or a gap.
7. **Reference data:** Instrument definitions (symbol, price, and size exponents) arrive over each 30-second cycle. Until one arrives, that instrument's prices cannot be scaled.
8. **Books (MBO only):** Buffer deltas until an instrument's snapshot arrives (each instrument about every 15 s), then replay from its anchor. A confirmed hole in `mktdata` frames clears every book on that channel. The snapshot that replaces them must be anchored at `S - 1` or later, where `S` is the frame that arrived after the hole. The full rules are in [Behavior and order-book rebuild rules](/traders/hyperliquid/wire-format#5-behavior-and-order-book-rebuild-rules).
9. **Liveness:** Something arrives at least every second. Treat 5 s of silence as a stalled path and reconnect.

### A first connection in Python

This minimal script verifies your key, compression handshake, and container framing (`pip install websockets`). It prints each frame's port, sequence number, and byte length without decoding the binary message payloads. It reads the key file from [Store the key on your host](/traders/authentication#store-the-key-on-your-host) and does not print the key. A container with a bad port, a length outside `24..1232`, a frame that runs past the message, the wrong magic, or a schema other than `3` is skipped whole: nothing from that message is printed. See [Wire format](/traders/hyperliquid/wire-format) to decode individual messages. This script does not reconnect and does not rebuild books.

```python
import os
from websockets.sync.client import connect   # pip install websockets

key = open(os.path.expanduser("~/.config/optimum-feed.key")).read().strip()
url = "wss://turbo-cmh.getoptimum.io/hl-tob"     # metro in your key's region

MAGIC_TOB = 0x445A
PORTS = ("mktdata", "refdata", "snapshot")

def frames(buf):
    out = []
    i = 0
    while i < len(buf):
        if i + 3 > len(buf):
            return None
        port = buf[i]
        n = int.from_bytes(buf[i + 1:i + 3], "little")
        end = i + 3 + n
        if port > 2 or n < 24 or n > 1232 or end > len(buf):
            return None
        frame = buf[i + 3:end]
        if (
            int.from_bytes(frame[0:2], "little") != MAGIC_TOB
            or frame[2] != 3
            or int.from_bytes(frame[22:24], "little") != n
        ):
            return None
        out.append((port, n, int.from_bytes(frame[4:12], "little")))
        i = end
    return out

# Sends the key as the subprotocol and offers permessage-deflate (the default).
with connect(url, subprotocols=["bearer." + key], max_size=1 << 20) as ws:
    for msg in ws:
        if isinstance(msg, str):                  # JSON notice, e.g. {"type":"lag",...}
            print("notice", msg)
            continue
        parsed = frames(msg)
        if parsed is None:
            continue
        for port, n, seq in parsed:
            print(PORTS[port], seq, n, "bytes")
```

### Printing quotes and trades

The script above only checks the handshake. This one decodes top-of-book `Quote` and `Trade` messages on `/hl-tob` (the same layouts are on `/hl-tob-xyz` and `/hl-tob-hip4`) and prints the symbol once its `InstrumentDefinition` has arrived. Prices and sizes are scaled with that definition's exponents.

It is a display of one connection, not a trading loop. It does not reorder frames, reconnect, or rebuild an order book. Those rules are in [Behavior and order-book rebuild rules](/traders/hyperliquid/wire-format#5-behavior-and-order-book-rebuild-rules). Because this example reads a single feed (`/hl-tob`), its `instruments` map is keyed by `instrument_id`; a consumer combining native (channel `1`), trade.xyz (channel `2`), or HIP-4 (channel `3`) must key by `(channel, instrument_id)`. The whole container is checked before any line is printed. A message type this script does not handle is skipped by its length. A `Quote` or `Trade` shorter than its layout is skipped, so a truncated field is never printed as a price.

Update Flags bit 2 means the bid is gone and bit 3 means the ask is gone. The zero price and quantity on a gone side are not a quote. This script prints `gone`. `hlfeed` JSON uses `null` for that object. See [Wire format](/traders/hyperliquid/wire-format) for every offset.

```python
import os
import struct
from websockets.sync.client import connect   # pip install websockets

key = open(os.path.expanduser("~/.config/optimum-feed.key")).read().strip()
url = "wss://turbo-nrt.getoptimum.io/hl-tob"   # one connection; a second region counts against the same limit

MAGIC_TOB = 0x445A
BID_GONE = 1 << 2
ASK_GONE = 1 << 3

def text(raw):
    return raw.split(b"\0", 1)[0].decode()

def i64(b):
    return int.from_bytes(b, "little", signed=True)

def u64(b):
    return int.from_bytes(b, "little")

def dec(n, exp):
    # Exact decimal. A binary float cannot hold every price.
    sign = "-" if n < 0 else ""
    digits = f"{abs(n):0{-exp + 1}d}" if exp < 0 else str(abs(n)) + "0" * exp
    if exp >= 0:
        return sign + digits
    return sign + digits[:exp] + "." + digits[exp:]

def frames(buf):
    out = []
    i = 0
    while i < len(buf):
        if i + 3 > len(buf):
            return None
        port = buf[i]
        n = int.from_bytes(buf[i + 1:i + 3], "little")
        end = i + 3 + n
        if port > 2 or n < 24 or n > 1232 or end > len(buf):
            return None
        frame = buf[i + 3:end]
        if (
            int.from_bytes(frame[0:2], "little") != MAGIC_TOB
            or frame[2] != 3
            or int.from_bytes(frame[22:24], "little") != n
        ):
            return None
        out.append(frame)
        i = end
    return out

def messages(frame):
    out = []
    o = 24
    while o < len(frame):
        if o + 4 > len(frame):
            return None
        mlen = frame[o + 1]
        if mlen < 4 or o + mlen > len(frame):
            return None
        out.append((frame[o], frame[o:o + mlen]))
        o += mlen
    return out

# instrument id -> symbol, price exponent, quantity exponent
books = {}

def line(kind, msg):
    if len(msg) < 8:
        return None
    iid = int.from_bytes(msg[4:8], "little")
    if kind == 0x02 and len(msg) >= 93:                 # InstrumentDefinition
        px = struct.unpack_from("b", msg, 91)[0]
        qx = struct.unpack_from("b", msg, 92)[0]
        books[iid] = (text(msg[10:74]), px, qx)
    elif kind == 0x03 and len(msg) >= 60 and iid in books:  # Quote
        sym, px, qx = books[iid]
        flags = msg[10]
        bid = "gone" if flags & BID_GONE else f"{dec(i64(msg[20:28]), px)} x {dec(u64(msg[28:36]), qx)}"
        ask = "gone" if flags & ASK_GONE else f"{dec(i64(msg[36:44]), px)} x {dec(u64(msg[44:52]), qx)}"
        return f"quote {sym} {bid} / {ask}"
    elif kind == 0x04 and len(msg) >= 52 and iid in books:  # Trade
        sym, px, qx = books[iid]
        price, qty = dec(i64(msg[20:28]), px), dec(u64(msg[28:36]), qx)
        return f"trade {sym} {price} x {qty} tid {u64(msg[36:44])}"
    return None

with connect(url, subprotocols=["bearer." + key], max_size=1 << 20) as ws:
    for raw in ws:
        if isinstance(raw, str):
            continue
        parsed = frames(raw)
        if parsed is None:
            continue
        chunks = []
        for frame in parsed:
            msgs = messages(frame)
            if msgs is None:
                chunks = None
                break
            chunks.append(msgs)
        if chunks is None:
            continue
        for msgs in chunks:
            for kind, msg in msgs:
                item = line(kind, msg)
                if item:
                    print(item)
```

A reviewed fixture, not a live capture, prints:

```text
quote BTC 61826.0 x 5.67775 / 61827.0 x 4.64579
quote BTC gone / 61827.0 x 4.64579
quote BTC 61826.0 x 5.67775 / gone
trade BTC 61829.0 x 0.02588 tid 660144337127107
```

`hlfeed` emits `null` for a gone side. The zero fields in the binary message are not in the object:

```json
{"type":"quote","channel":1,"symbol":"BTC","instrument_id":0,"bid":{"price":"61826.0","qty":"5.67775","orders":25},"ask":null,"ts":1795766640300790162}
```
