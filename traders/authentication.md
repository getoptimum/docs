---
title: Authentication
description: Get your Optimum for Traders feed key in Console, store it safely, and send it in the WebSocket handshake.
---

# Authentication

Every feed endpoint requires an `ofk_` feed key from [Console](https://console.getoptimum.xyz/). One key covers every feed active on your organization's account.

<svg viewBox="0 0 1100 248" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pick feeds in Console Store, copy your feed key from My feeds and keys, save it in a mode-600 file, and send bearer.ofk_ on the WebSocket handshake" style="width:100%;height:auto;max-width:1100px;display:block;margin:1.5rem auto;">
  <defs>
    <marker id="auth-flow-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
      <path d="M0,0 L10,5 L0,10 L2.2,5 Z" fill="currentColor" fill-opacity="0.55"></path>
    </marker>
  </defs>
  <line x1="248" y1="124" x2="296" y2="124" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#auth-flow-arrow)"></line>
  <line x1="524" y1="124" x2="572" y2="124" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#auth-flow-arrow)"></line>
  <line x1="800" y1="124" x2="848" y2="124" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#auth-flow-arrow)"></line>
  <rect x="20" y="48" width="228" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="134" y="84" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">1 · Store</text>
  <text x="134" y="118" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="20" font-weight="400" letter-spacing="-0.4" fill="currentColor">Pick feeds</text>
  <text x="134" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="500" fill="currentColor" fill-opacity="0.72">Card or crypto</text>
  <text x="134" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="500" fill="currentColor" fill-opacity="0.55">2–10 connections</text>
  <rect x="296" y="48" width="228" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="410" y="84" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">2 · My feeds</text>
  <text x="410" y="118" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="20" font-weight="400" letter-spacing="-0.4" fill="currentColor">Copy key</text>
  <text x="410" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="500" fill="currentColor" fill-opacity="0.72">Show, copy, or rotate</text>
  <text x="410" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="500" fill="currentColor" fill-opacity="0.55">starts with ofk_</text>
  <rect x="572" y="48" width="228" height="152" rx="20" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></rect>
  <text x="686" y="84" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55" style="text-transform:uppercase">3 · Host</text>
  <text x="686" y="118" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="20" font-weight="400" letter-spacing="-0.4" fill="currentColor">Save to file</text>
  <text x="686" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="500" fill="currentColor" fill-opacity="0.72">chmod 600</text>
  <text x="686" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="500" fill="currentColor" fill-opacity="0.55">one line, no CLI arg</text>
  <rect x="848" y="40" width="232" height="168" rx="20" fill="#B87CFF" fill-opacity="0.07" stroke="#B87CFF" stroke-width="2"></rect>
  <text x="964" y="80" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="#B87CFF" style="text-transform:uppercase">4 · Handshake</text>
  <text x="964" y="116" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="20" font-weight="400" letter-spacing="-0.4" fill="currentColor">Connect</text>
  <text x="964" y="150" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="500" fill="currentColor" fill-opacity="0.78">bearer.ofk_…</text>
  <text x="964" y="172" text-anchor="middle" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="500" fill="currentColor" fill-opacity="0.55">HTTP 101 on success</text>
</svg>

## Get a feed key in Console

1. Sign in to [Console](https://console.getoptimum.xyz/) (or create a self-serve account).
2. Under **Feeds**, open **Store**. Pick the feeds and a live connection count (each plan includes 2, up to 10). Hyperliquid and Robinhood Chain are sold as **Global**, so the key connects at Tokyo, Columbus, Ohio, Washington, D.C., and London. The Store card for Robinhood Chain can still say **Tokyo**. Console **My feeds** lists Tokyo, Ohio, and Washington, D.C. Use the hostname in [Endpoints](/traders/endpoints). The Store shows the price for the period you pick. A month is $400 for the sequencer feed, $450 for each native or HIP-3 top-of-book feed, $1,500 for each native or HIP-3 market-by-order feed, $30 for HIP-4 top of book, and $100 for HIP-4 market by order:
    * **Robinhood Chain — Sequencer feed** (`/rh`)
    * **Hyperliquid — Native Perps (Top of Book & Trades)** (`/hl-tob`)
    * **Hyperliquid — HIP-3 Markets (Top of Book & Trades)** (`/hl-tob-xyz`, trade.xyz; includes `/hl-tob-hip4`)
    * **Hyperliquid — HIP-4 Outcome Markets (Top of Book & Trades)** (`/hl-tob-hip4`)
    * **Hyperliquid — Native Perps (Market by Order)** (`/hl-mbo`)
    * **Hyperliquid — HIP-3 Markets (Market by Order)** (`/hl-mbo-xyz`, trade.xyz; includes `/hl-mbo-hip4`)
    * **Hyperliquid — HIP-4 Outcome Markets (Market by Order)** (`/hl-mbo-hip4`)

    The price of each HIP-3 plan includes the HIP-4 feed of the same depth. You can also buy either HIP-4 feed separately.
3. Pay by **Card** or **USDC**, for **1 day**, **1 week**, or **1 month**. By card, due today is $1 for a 24-hour test. The 24 hours start when your key first connects, and the test ends no later than 14 days after purchase. If the key does not connect within those 14 days, the test ends and the period price is not charged. When a test ends after a connection, the period price is charged automatically. Feeds you add during the test are billed when it ends. The order summary states this clock for the order you are placing. USDC is a prepayment for that period, with no test.
4. Open **Feeds → My feeds and keys**. Once payment confirms, your active feeds and your organization's feed key appear there.
5. Use **Show** or **Copy** to retrieve the `ofk_` key.

Your organization has one feed key that opens every active feed on the account.

## The card test and cancellation

The Store order summary is the clock. Due today is $1 for a 24-hour test. For a plan still on its test, those 24 hours start at the key's first connection and end no later than 14 days after purchase. If the key never connects in those 14 days, the test ends and the period price is not charged. Each plan is tested on its own. A cart is tested only when every plan in it is still untested; a plan you have already tested is charged for its first period at checkout. During the test, connection and plan changes on Billing are free until it ends.

Cancel a card subscription on **Account → Billing** (the **Cancel** button on that subscription, not the Stripe billing page, which holds the card and invoices). Canceling stops the next charge. During the test, that charge is the first period price: the feeds keep working until the test ends, and the period price is not charged. After the test, the feeds keep working until the end of the period already paid for. You can resume until then. Nothing is refunded.

A USDC prepay has no test and is not canceled. Billing shows the date it runs to. Extend it from the Store.

## Store the key on your host

Keep the key in a file only your user can read. Optimum's command-line tools read the key from a file path and never accept it as a command-line argument, so it stays out of shell history and process listings.

Create the file once. Running this again leaves a key that is already there, and it never prints the file. A missing file is created empty, mode 600. An empty file stays empty so you can paste into it. A file that already has the key is left byte for byte, and its mode is set to 600.

```bash
key="$HOME/.config/optimum-feed.key"
mkdir -p "$(dirname "$key")"
if [ ! -e "$key" ]; then
  install -m 600 /dev/null "$key"
  echo "Created $key (mode 600). Paste the ofk_ key from Console onto one line."
elif [ ! -s "$key" ]; then
  chmod 600 "$key"
  echo "$key is empty. Paste the ofk_ key from Console onto one line."
else
  chmod 600 "$key"
  echo "Left $key unchanged."
fi
```

Paste the key with an editor, on one line. `hlfeed` and Go's `client.ReadKeyFile` trim leading and trailing whitespace (including a trailing newline) and fail locally before dialing if the file is empty or contains embedded whitespace or invalid characters; other clients may pass raw whitespace on the wire unless you trim it. Do not send a feed key in email or chat, and do not commit it to source control. The Hyperliquid and Robinhood Chain quick starts read this same file. When it already contains the key, skip the save step on those pages.

## WebSocket handshake

Send the key on the opening WebSocket upgrade request. The endpoint checks these forms in order:

1. `Sec-WebSocket-Protocol: bearer.<key>` (recommended). The server echoes that exact subprotocol in the HTTP 101 response and selects no other.
2. `Authorization: Bearer <key>`.
3. `?token=<key>` in the query string, only if the key was explicitly issued with query-string access (off by default). Avoid query parameters because URLs are often recorded in proxy logs.

Do not put the key in the URL path. TLS (`wss://`) is required on every endpoint.

## Feed scope and connection limits

* **Feed and region scope:** A key only opens paths for feeds active on your account in the regions your plan covers (**Americas** covers `cmh` and `iad`; **Tokyo** covers `nrt`; **London** covers `lhr`; **Global** covers all metros). Connecting to an inactive feed or an excluded metro is refused with HTTP 401 or 403.
* **Connection limit:** Each plan includes 2 live connections per feed, and Billing can raise that to 10. The count is for that feed on your key, across every region: one connection in Tokyo and one in Ohio are two. Each feed path has its own count, so `/hl-tob` and `/hl-tob-xyz` do not share a limit. A HIP-4 feed included with a HIP-3 plan has the same limit as that plan, counted separately. A fallback socket you leave open uses one of those connections, so keep it closed until the primary connection fails. A connection past the limit is refused with HTTP 401 or 403.
* **Expiry:** When a subscription or prepaid period ends, access stops and open sockets close.

## Rotating an exposed key

If you suspect a key has been leaked, open **Feeds → My feeds and keys** in Console and click **Rotate**. Console replaces the key immediately, and regional endpoints drop connections using the previous key within seconds.

## Refusals and closes

A refused upgrade returns HTTP 401. The same refusal can also arrive as HTTP 403. Treat either code as a rejected key: the response does not say which check failed, and retrying it will not succeed until that check changes. Both codes cover:

* missing key
* unknown, rotated, or revoked key
* expired plan or key
* feed not enabled on the key
* metro region not covered by the key's plan
* connection limit reached
* key sent in `?token=` when query access is disabled

After the connection is open, the key is not re-checked per message, but if it is rotated, revoked, or expires, the server closes the socket with WebSocket close code **1008**. See [Endpoints](/traders/endpoints) for all HTTP and WebSocket status codes.

## Next steps

* Hyperliquid: [quick start](/traders/hyperliquid/quick-start).
* Robinhood Chain: [quick start](/traders/robinhood-chain/quick-start).
* Hostnames and status codes: [Endpoints](/traders/endpoints).
