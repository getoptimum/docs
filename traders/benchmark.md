---
title: Benchmark
description: Compare Optimum for Traders with the public feed from one host, matching the same event on both sockets.
---

# Benchmark

Compare arrival time on the machine you will trade from. Open one Optimum connection and one public connection on that host, match the same event, and subtract the two local receive times. A negative result means the Optimum frame was read first.

Run this next to the endpoint you will use. For Hyperliquid that is `iad` or `cmh` when you are in the US, and `nrt` when you are in Tokyo. For Robinhood Chain the listed endpoint is `nrt`. A path from somewhere else measures that path. One Optimum socket is the whole test: the live connection limit is per feed across every region, so test one region at a time.

Both timestamps are taken on this host when each socket delivers the event, so the comparison does not depend on the venue clock. [Measuring latency](/traders/hyperliquid/wire-format#measuring-latency) explains which field on the frame is the publisher clock and why that is a different number.

## Turnkey CLI

A command-line benchmark tool (`hlfeed bench`) that prints a full terminal summary and writes a shareable HTML report is coming soon. In the meantime, run the Python scripts below on your trading host.

## Hyperliquid trades

Match each trade on its Hyperliquid trade id (`tid`). The public feed is `wss://api.hyperliquid.xyz/ws`. Optimum is `/hl-tob` (or `/hl-tob-xyz` for a trade.xyz symbol). The script below collects 200 matched BTC trades and prints the median, in milliseconds, of Optimum's receive time minus the public feed's. It reads the same `~/.config/optimum-feed.key` file used across these docs.

```python
import json
import os
import statistics
import threading
import time
from websockets.sync.client import connect   # pip install websockets

KEY = open(os.path.expanduser("~/.config/optimum-feed.key")).read().strip()
OPTIMUM = "wss://turbo-iad.getoptimum.io/hl-tob"   # pick the metro closest to this host
COIN = "BTC"
WANT = 200

public = {}     # trade id -> local receive time, ns
optimum = {}
lock = threading.Lock()

def u64(b):
    return int.from_bytes(b, "little")

def text(raw):
    return raw.split(b"\0", 1)[0].decode()

def trades(buf, symbols):
    i = 0
    while i + 3 <= len(buf):
        n = int.from_bytes(buf[i + 1:i + 3], "little")
        frame = buf[i + 3:i + 3 + n]
        i += 3 + n
        o = 24
        while o + 4 <= len(frame):
            kind, mlen = frame[o], frame[o + 1]
            if mlen < 4 or o + mlen > len(frame):
                break
            msg = frame[o:o + mlen]
            o += mlen
            iid = int.from_bytes(msg[4:8], "little")
            if kind == 0x02 and len(msg) >= 74:
                symbols[iid] = text(msg[10:74])
            elif kind == 0x04 and len(msg) >= 44 and symbols.get(iid) == COIN:
                yield u64(msg[36:44])

def read_public():
    with connect("wss://api.hyperliquid.xyz/ws", max_size=1 << 20) as ws:
        ws.send(json.dumps({"method": "subscribe", "subscription": {"type": "trades", "coin": COIN}}))
        for raw in ws:
            now = time.time_ns()
            data = json.loads(raw).get("data")
            if not isinstance(data, list):   # subscriptionResponse carries the subscription, not trades
                continue
            with lock:
                for trade in data:
                    public.setdefault(trade["tid"], now)

def read_optimum():
    symbols = {}
    with connect(OPTIMUM, subprotocols=["bearer." + KEY], max_size=1 << 20) as ws:
        for raw in ws:
            if isinstance(raw, str):
                continue
            now = time.time_ns()
            with lock:
                for tid in trades(raw, symbols):
                    optimum.setdefault(tid, now)

threading.Thread(target=read_public, daemon=True).start()
threading.Thread(target=read_optimum, daemon=True).start()

deltas = []
seen = set()
while len(deltas) < WANT:
    time.sleep(0.2)
    with lock:
        for tid in set(public) & set(optimum):
            if tid not in seen:
                seen.add(tid)
                deltas.append((optimum[tid] - public[tid]) / 1e6)
print(f"matched {len(deltas)}  median {statistics.median(deltas):.2f} ms")
```

`tid` on the public trade and Trade ID on `/hl-tob` are the same Hyperliquid trade id. Wait until the script has matched the count you asked for; the first few seconds include whichever socket connected first.

## Robinhood Chain blocks

Use the same shape against `wss://feed.mainnet.chain.robinhood.com` and `wss://turbo-nrt.getoptimum.io/rh`. Match `sequenceNumber` (see [Messages](/traders/robinhood-chain/messages)), ignore any `{"type":"lag"}` notice, and take the median of Optimum's receive time minus the official feed's. Columbus, Ohio (`cmh`) is not a listed Robinhood Chain endpoint yet, so this comparison uses Tokyo (`nrt`).

```python
import json
import os
import statistics
import threading
import time
from websockets.sync.client import connect   # pip install websockets

KEY = open(os.path.expanduser("~/.config/optimum-feed.key")).read().strip()
OPTIMUM = "wss://turbo-nrt.getoptimum.io/rh"
OFFICIAL = "wss://feed.mainnet.chain.robinhood.com"
WANT = 200

official = {}   # sequenceNumber -> local receive time, ns
optimum = {}
lock = threading.Lock()

def read_feed(url, target, subprotocols=None):
    with connect(url, subprotocols=subprotocols, max_size=1 << 20) as ws:
        for raw in ws:
            now = time.time_ns()
            frame = json.loads(raw)
            if frame.get("type") == "lag":
                continue
            with lock:
                for msg in frame.get("messages") or []:
                    seq = msg.get("sequenceNumber")
                    if seq is not None:
                        target.setdefault(seq, now)

threading.Thread(target=read_feed, args=(OFFICIAL, official), daemon=True).start()
threading.Thread(target=read_feed, args=(OPTIMUM, optimum, ["bearer." + KEY]), daemon=True).start()

deltas = []
seen = set()
while len(deltas) < WANT:
    time.sleep(0.2)
    with lock:
        for seq in set(official) & set(optimum):
            if seq not in seen:
                seen.add(seq)
                deltas.append((optimum[seq] - official[seq]) / 1e6)
print(f"matched {len(deltas)}  median {statistics.median(deltas):.2f} ms")
```
