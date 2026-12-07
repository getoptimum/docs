---
title: Introduction to Optimum Console
description: Optimum is a gateway network that delivers Ethereum blocks to your beacon node sooner, propagates the blocks you propose faster, and recommends a bid cutoff for the MEV sidecar you already run.
---

# Introduction to Optimum Console

::: tip Optimum for Traders
Looking for Hyperliquid market data or the Robinhood Chain sequencer feed? Go to [Optimum for Traders](/traders/).
:::

Optimum is a network of gateways you run beside your beacon node. The gateway delivers Ethereum blocks sooner, so your validators can attest to the head that was actually proposed. Where Optimum enables it, it also propagates the blocks you propose to the network faster, and recommends the bid cutoff for the MEV sidecar you already run, so you can wait longer for a bid without risking a missed slot.

These pages are the runbook for that setup. They are for staking providers and for people who run their own validators. [Start here](/start/what-optimum-does) if you want the path before the detail. [Open Console](https://console.getoptimum.xyz/) when you are ready to enroll a gateway.

Your validators can only attest to a block after it reaches your beacon node. When the block arrives late, attestations miss or vote on the wrong head. When you propose, the bid cutoff sets how long the sidecar waits for a better bid. If you wait too long, your block is late. If you cut off too early, you leave value behind.

## What Optimum is

**mump2p** is the protocol under the peer-to-peer mesh. Peers send coded pieces of a block and rebuild it from whichever pieces arrive first, instead of waiting for a full copy. The Optimum network is the mesh of gateways that speak that protocol. The protocol and the network are not the same thing. See [mump2p protocol](/docs/learn/overview/p2p) for the protocol.

You join the mesh by running the **Optimum gateway**, one container on a host beside your beacon node.

<div class="data-path">

<svg viewBox="0 0 1340 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Data path: Optimum mesh to your gateway (you run it) to your beacon node (unchanged) to your validator client (unchanged)">
  <defs>
    <marker id="path-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
      <path d="M0,0 L10,5 L0,10 L2.2,5 Z" fill="currentColor" fill-opacity="0.55"></path>
    </marker>
  </defs>
  <line x1="272" y1="150" x2="348" y2="150" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#path-arrow)"></line>
  <line x1="652" y1="150" x2="728" y2="150" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#path-arrow)"></line>
  <line x1="992" y1="150" x2="1068" y2="150" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.25" marker-end="url(#path-arrow)"></line>
  <path d="M 40,60 L 240,60 A 20,20 0 0 1 260,80 L 260,220 A 20,20 0 0 1 240,240 L 40,240 A 20,20 0 0 1 20,220 L 20,80 A 20,20 0 0 1 40,60 Z" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></path>
  <text x="46" y="98" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55">NETWORK</text>
  <text x="46" y="136" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">Optimum mesh</text>
  <text x="46" y="178" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">Interconnected</text>
  <text x="46" y="200" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.72">mump2p nodes</text>
  <path d="M 440,50 L 620,50 A 20,20 0 0 1 640,70 L 640,170 A 80,80 0 0 1 560,250 L 380,250 A 20,20 0 0 1 360,230 L 360,130 A 80,80 0 0 1 440,50 Z" fill="#B87CFF" fill-opacity="0.07" stroke="#B87CFF" stroke-width="2"></path>
  <text x="396" y="94" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="#B87CFF">GATEWAY</text>
  <text x="396" y="140" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="28" font-weight="400" letter-spacing="-0.5" fill="currentColor">Your gateway</text>
  <text x="396" y="188" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.6">(you run it)</text>
  <path d="M 760,60 L 960,60 A 20,20 0 0 1 980,80 L 980,220 A 20,20 0 0 1 960,240 L 760,240 A 20,20 0 0 1 740,220 L 740,80 A 20,20 0 0 1 760,60 Z" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></path>
  <text x="766" y="98" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55">CONSENSUS</text>
  <text x="766" y="136" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">Your beacon node</text>
  <text x="766" y="188" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.6">(unchanged)</text>
  <path d="M 1100,60 L 1300,60 A 20,20 0 0 1 1320,80 L 1320,220 A 20,20 0 0 1 1300,240 L 1100,240 A 20,20 0 0 1 1080,220 L 1080,80 A 20,20 0 0 1 1100,60 Z" fill="currentColor" fill-opacity="0.035" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.25"></path>
  <text x="1106" y="98" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.1" fill="currentColor" fill-opacity="0.55">VALIDATOR</text>
  <text x="1106" y="136" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="400" letter-spacing="-0.5" fill="currentColor">Your validator client</text>
  <text x="1106" y="188" font-family="Geist, ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="500" fill="currentColor" fill-opacity="0.6">(unchanged)</text>
</svg>

</div>

The gateway is a peer of your consensus client. It passes blocks to the client and never receives validator keys. Your validator client, keys, and signing setup stay exactly as they are.

## What you get

| | What it does | Where you see it |
| --- | --- | --- |
| **Signal** | The gateway hands your beacon node blocks from the mesh, so your validators receive blocks sooner. That improves attestation performance. | The Signal home in Console, then **Network** under **Performance** |
| **Accelerate** | Propagates the blocks you propose to the network faster, and recommends the bid cutoff that lets your MEV sidecar use that extra time. The number comes from slots you already proposed. You download the config and deploy it on your own MEV sidecar. Offered to entity accounts. Shown when Optimum enables the organization and it has at least 200 active validators on mainnet. | Accelerate in Console, under **MEV outcome**. See [Acceleration](/accelerate/where-results-show). |

Console never changes your infrastructure. Optimum does not host gateways. You run the gateway and apply any configuration yourself.

## Who it is for

* **Staking providers and other entities.** Run a gateway beside each beacon node, register your validator indices so Console can measure the result, then use Accelerate on your proposals.
* **Individuals who run validators.** Signal works the same way for you. Accelerate is offered to entity accounts, and the sidebar shows it once Optimum enables the organization and it has at least 200 active validators on mainnet. [Account type](/getting-in/account-type).
* **Participants without validators.** Run a stream-only gateway to receive blocks from the mesh and serve them to your own consumers. This is a supported account.

## The path

Start here. This is the operator setup.

1. **[What Optimum does](/start/what-optimum-does).** How the pieces fit, which path is yours, and what the host needs.
2. **[Create an account](/getting-in/create-an-account).** Register your organization in Console.
3. **[Signal](/signal/what-signal-does).** Name the gateway, start it, peer your consensus client, verify it, and register your validator indices.
4. **[Accelerate](/accelerate/what-accelerate-does).** Shown once Optimum enables your organization and you have at least 200 active validators on mainnet. Then, once enough proposals are measured, read the cutoff recommendation and set it on your MEV sidecar.

[Open Console](https://console.getoptimum.xyz/)

The other sections come after that setup:

* **[Sync validator keys](/keysync/)** keeps a changing validator set in line with Console. You get there from [Register keys](/signal/register-keys).
* **[Run the gateway](/operate/run-the-gateway)** opens the gateway manual: every setting, metric, and log line.
* **[mump2p protocol](/docs/learn/overview/p2p)** is the general Optimum docs, for how the mesh works.
