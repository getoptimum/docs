---
title: Benchmark
description: Compare Optimum for Traders with the public feed from one host, matching the same event on both sockets and reporting coverage alongside latency.
---

# Benchmark

Compare arrival time on the machine you will trade from. Open one Optimum connection and one public connection on that host, match the same event (`tid` for Hyperliquid trades, `sequenceNumber` for Robinhood Chain blocks), and compare the two local application receive times.

Run this next to the endpoint you will use: `iad` or `cmh` in the US, `lhr` in London, and `nrt` in Tokyo. A path from somewhere else measures that path. One Optimum socket is the whole test: the live connection limit is per feed across every region, so test one region at a time.

Both timestamps are taken on this host when each socket delivers the event, so the comparison does not depend on the venue clock. [Measuring latency](/traders/hyperliquid/wire-format#measuring-latency) explains which field on the frame is the publisher clock and why that is a different number.

## Sign convention and methodology

* **Two sign conventions appear on this page:**
    * In the **`hlfeed bench` terminal summary and HTML report**, **lead** is `public - optimum` (positive means Optimum arrived first). The `-raw` JSONL file writes both `delta_ms` (`optimum - public`, negative means Optimum arrived first) and `lead_ms` (`-delta_ms`, positive means Optimum arrived first).
    * In the **Python scripts** below, **delta** is `optimum - public` (negative means Optimum arrived first).
* **Live-start barrier:** Both feeds must be connected and delivering live events before matching starts, so initial subscription history or connect backlog is not counted as latency or misses.
* **Sample weighting:** One public Hyperliquid WebSocket message can contain several trades from the same block. Those trades share one public receive timestamp, so `hlfeed bench` reports both matched trade count and distinct public message count.
* **Coverage alongside latency:** Median latency on matched events alone hides drops. Always read matched count, unmatched counts, and lag notices together.

## Turnkey CLI (`hlfeed bench`)

`hlfeed bench` (available from `v0.3.0`, installed with `@latest`) runs one Optimum socket at a time against the public feed, prints an 80-column terminal summary with median, `p05`, `p95`, sparkline, and settled coverage, and can write a self-contained HTML report (`-html`) or raw JSONL (`-raw`).

```bash
go install github.com/getoptimum/hyperliquid-feed/cmd/hlfeed@latest
hlfeed bench -feed tob,tob-xyz,rh -metro nrt -key-file ~/.config/optimum-feed.key -html report.html -raw bench.jsonl.gz
```

<video controls muted playsinline preload="metadata" poster="/traders/hlfeed-bench-poster.png" style="width:100%;border-radius:12px;border:1px solid var(--vp-c-divider);margin:1rem 0;">
  <source src="/traders/hlfeed-bench-demo.mp4" type="video/mp4" />
</video>

*Recorded from a live `hlfeed bench` run on a local machine for visual illustration only — not a benchmark claim. Run `hlfeed bench` on your own trading host in your target metro to measure your path.*

### `hlfeed bench` flags

| Flag | Default | Description |
| --- | --- | --- |
| `-feed` | `tob` | Comma-separated feeds to race in turn: `tob`, `tob-xyz`, `mbo`, `mbo-xyz`, `rh`. The HIP-4 feeds are not supported |
| `-metro` | *(required)* | Endpoint metro: `nrt`, `iad`, `cmh`, or `lhr`. `hlfeed bench -h` in v0.3.2 still lists `nrt`, `iad`, or `cmh`; `lhr` is accepted. See [Endpoints](/traders/endpoints) |
| `-key-file` | `~/.config/hlfeed.key` | Path to your `ofk_` key file; pass `~/.config/optimum-feed.key` to reuse the file from [Authentication](/traders/authentication#store-the-key-on-your-host) |
| `-symbol` | `BTC` / `xyz:TSLA` | Symbol to match for Hyperliquid feeds (`xyz:` prefix for `-xyz` feeds) |
| `-samples` | `200` | Matched events per feed before stopping (`0` runs for `-duration`) |
| `-duration` | `2m` | Maximum time to run per feed |
| `-brief` | `false` | Print one compact summary line per feed |
| `-html` | *(off)* | Write a self-contained dark-mode HTML report to this path |
| `-raw` | *(off)* | Write raw matched events as JSON lines (`.jsonl` or `.jsonl.gz`) |

`hlfeed bench` stops each feed when `-samples` is reached, `-duration` expires, or a reader fails, and exits non-zero on a fatal auth error, a reader failure with zero matches, or an output write error.

## Hyperliquid trades (Python)

If you prefer a standalone script, match each trade on its Hyperliquid trade id (`tid`) against `wss://api.hyperliquid.xyz/ws` and `/hl-tob` (or `/hl-tob-xyz` for a trade.xyz symbol).

This script waits until both sockets are live, bounds retained unmatched IDs (`MAX_PENDING`), counts lag notices, stops on deadline (`DEADLINE_S`) or reader failure, and closes both sockets before reporting. Sign convention: `optimum - public` in milliseconds (negative means Optimum arrived first).

```python
from collections import OrderedDict
import json
import os
import statistics
import threading
import time
from websockets.sync.client import connect   # pip install websockets

KEY = open(os.path.expanduser("~/.config/optimum-feed.key")).read().strip()
OPTIMUM = "wss://turbo-iad.getoptimum.io/hl-tob"   # pick the metro closest to this host
PUBLIC = "wss://api.hyperliquid.xyz/ws"
COIN = "BTC"
WANT = 200
DEADLINE_S = 120.0
MAX_PENDING = 2000

def u64(b):
    return int.from_bytes(b, "little")

def text(raw):
    return raw.split(b"\0", 1)[0].decode()

def trades(buf, symbols):
    i = 0
    while i + 3 <= len(buf):
        n = int.from_bytes(buf[i + 1:i + 3], "little")
        end = i + 3 + n
        if buf[i] > 2 or n < 24 or n > 1232 or end > len(buf):
            return
        frame = buf[i + 3:end]
        i = end
        o = 24
        while o + 4 <= len(frame):
            kind, mlen = frame[o], frame[o + 1]
            if mlen < 4 or o + mlen > len(frame):
                break
            msg = frame[o:o + mlen]
            o += mlen
            if len(msg) < 8:
                continue
            iid = int.from_bytes(msg[4:8], "little")
            if kind == 0x02 and len(msg) >= 74:
                symbols[iid] = text(msg[10:74])
            elif kind == 0x04 and len(msg) >= 44 and symbols.get(iid) == COIN:
                yield u64(msg[36:44])

def remember(store, key, value):
    if key in store:
        return
    store[key] = value
    if len(store) > MAX_PENDING:
        store.popitem(last=False)

def p95(values):
    s = sorted(values)
    return s[min(len(s) - 1, int(0.95 * (len(s) - 1)))]

def summarize(deltas, optimum_pending, public_pending, lag_notices, reason):
    print(f"stop={reason} matched={len(deltas)} optimum_only={len(optimum_pending)} "
          f"public_only={len(public_pending)} lag_notices={lag_notices}")
    if not deltas:
        print("no matched events (no latency computed)")
        return
    print(f"delta (optimum - public, negative = Optimum earlier): "
          f"median={statistics.median(deltas):.2f} ms  p95={p95(deltas):.2f} ms")

def run():
    public, optimum = OrderedDict(), OrderedDict()
    seen, deltas = set(), []
    live = {"public": False, "optimum": False}
    errors, sockets = {}, []
    lag_notices = 0
    stop = threading.Event()
    lock = threading.Lock()

    def record(side, tid, now_ns):
        if tid in seen:
            return
        mine = optimum if side == "optimum" else public
        other = public if side == "optimum" else optimum
        if tid in other:
            other_ns = other.pop(tid)
            seen.add(tid)
            opt_ns, pub_ns = (now_ns, other_ns) if side == "optimum" else (other_ns, now_ns)
            deltas.append((opt_ns - pub_ns) / 1e6)
            if len(deltas) >= WANT:
                stop.set()
        else:
            remember(mine, tid, now_ns)

    def read_public():
        try:
            with connect(PUBLIC, max_size=1 << 20, open_timeout=10) as ws:
                with lock:
                    sockets.append(ws)
                ws.send(json.dumps({"method": "subscribe", "subscription": {"type": "trades", "coin": COIN}}))
                for raw in ws:
                    if stop.is_set():
                        break
                    now = time.time_ns()
                    data = json.loads(raw).get("data")
                    if not isinstance(data, list):
                        continue
                    with lock:
                        if not live["public"]:
                            live["public"] = True
                            continue   # skip initial subscription snapshot
                        if not live["optimum"]:
                            continue
                        for trade in data:
                            record("public", trade["tid"], now)
        except Exception as exc:
            if not stop.is_set():
                with lock:
                    errors["public"] = str(exc)
                stop.set()

    def read_optimum():
        nonlocal lag_notices
        symbols = {}
        try:
            with connect(OPTIMUM, subprotocols=["bearer." + KEY], max_size=1 << 20, open_timeout=10) as ws:
                with lock:
                    sockets.append(ws)
                for raw in ws:
                    if stop.is_set():
                        break
                    if isinstance(raw, str):
                        if json.loads(raw).get("type") == "lag":
                            with lock:
                                lag_notices += 1
                        continue
                    now = time.time_ns()
                    tids = list(trades(raw, symbols))
                    with lock:
                        if symbols and not live["optimum"]:
                            live["optimum"] = True
                        if not (live["public"] and live["optimum"]):
                            continue
                        for tid in tids:
                            record("optimum", tid, now)
        except Exception as exc:
            if not stop.is_set():
                with lock:
                    errors["optimum"] = str(exc)
                stop.set()

    t_pub = threading.Thread(target=read_public, daemon=True)
    t_opt = threading.Thread(target=read_optimum, daemon=True)
    t_pub.start()
    t_opt.start()

    stop.wait(timeout=DEADLINE_S)
    stop.set()
    with lock:
        for ws in sockets:
            try:
                ws.close()
            except Exception:
                pass
    t_pub.join(timeout=2)
    t_opt.join(timeout=2)

    if errors:
        reason = "error:" + ";".join(f"{k}={v}" for k, v in errors.items())
    elif len(deltas) >= WANT:
        reason = "samples_reached"
    else:
        reason = "deadline"
    summarize(deltas, optimum, public, lag_notices, reason)

if __name__ == "__main__":
    run()
```

`optimum_only` and `public_only` count events seen after both sockets were live that were still unmatched when the run stopped (including in-flight events right at the end of the run).

## Robinhood Chain blocks (Python)

Use the same bounded pattern against `wss://feed.mainnet.chain.robinhood.com` and the Robinhood Chain endpoint closest to this host (`nrt`, `iad`, `cmh`, or `lhr`). Match `sequenceNumber` (see [Messages](/traders/robinhood-chain/messages)), count `{"type": "lag"}` notices separately, and report `optimum - public` in milliseconds (negative means Optimum arrived first).

```python
from collections import OrderedDict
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
DEADLINE_S = 120.0
MAX_PENDING = 2000

def remember(store, key, value):
    if key in store:
        return
    store[key] = value
    if len(store) > MAX_PENDING:
        store.popitem(last=False)

def p95(values):
    s = sorted(values)
    return s[min(len(s) - 1, int(0.95 * (len(s) - 1)))]

def summarize(deltas, optimum_pending, official_pending, lag_notices, reason):
    print(f"stop={reason} matched={len(deltas)} optimum_only={len(optimum_pending)} "
          f"public_only={len(official_pending)} lag_notices={lag_notices}")
    if not deltas:
        print("no matched events (no latency computed)")
        return
    print(f"delta (optimum - public, negative = Optimum earlier): "
          f"median={statistics.median(deltas):.2f} ms  p95={p95(deltas):.2f} ms")

def run():
    official, optimum = OrderedDict(), OrderedDict()
    seen, deltas = set(), []
    live = {"official": False, "optimum": False}
    errors, sockets = {}, []
    lag_notices = 0
    stop = threading.Event()
    lock = threading.Lock()

    def record(side, seq, now_ns):
        if seq in seen:
            return
        mine = optimum if side == "optimum" else official
        other = official if side == "optimum" else optimum
        if seq in other:
            other_ns = other.pop(seq)
            seen.add(seq)
            opt_ns, pub_ns = (now_ns, other_ns) if side == "optimum" else (other_ns, now_ns)
            deltas.append((opt_ns - pub_ns) / 1e6)
            if len(deltas) >= WANT:
                stop.set()
        else:
            remember(mine, seq, now_ns)

    def read_feed(side, url, subprotocols=None):
        nonlocal lag_notices
        try:
            with connect(url, subprotocols=subprotocols, max_size=1 << 20, open_timeout=10) as ws:
                with lock:
                    sockets.append(ws)
                for raw in ws:
                    if stop.is_set():
                        break
                    now = time.time_ns()
                    frame = json.loads(raw)
                    if frame.get("type") == "lag":
                        with lock:
                            lag_notices += 1
                        continue
                    seqs = [m["sequenceNumber"] for m in (frame.get("messages") or []) if "sequenceNumber" in m]
                    with lock:
                        if not live[side]:
                            live[side] = True
                            continue   # skip first frame on connect
                        if not (live["official"] and live["optimum"]):
                            continue
                        for seq in seqs:
                            record(side, seq, now)
        except Exception as exc:
            if not stop.is_set():
                with lock:
                    errors[side] = str(exc)
                stop.set()

    t_pub = threading.Thread(target=read_feed, args=("official", OFFICIAL), daemon=True)
    t_opt = threading.Thread(target=read_feed, args=("optimum", OPTIMUM, ["bearer." + KEY]), daemon=True)
    t_pub.start()
    t_opt.start()

    stop.wait(timeout=DEADLINE_S)
    stop.set()
    with lock:
        for ws in sockets:
            try:
                ws.close()
            except Exception:
                pass
    t_pub.join(timeout=2)
    t_opt.join(timeout=2)

    if errors:
        reason = "error:" + ";".join(f"{k}={v}" for k, v in errors.items())
    elif len(deltas) >= WANT:
        reason = "samples_reached"
    else:
        reason = "deadline"
    summarize(deltas, optimum, official, lag_notices, reason)

if __name__ == "__main__":
    run()
```
