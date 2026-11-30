---
title: What Optimum does
description: The gateway, Signal, and Accelerate, in the words Console uses.
---

# What Optimum does

You run one container, the Optimum gateway, on a host that can reach your beacon node. The gateway enrolls with an enrollment key from Console, joins the mesh, and your consensus client peers it. That peering is **Signal**.

**Accelerate** is separate. Optimum propagates the blocks you propose to the network faster, and because they arrive sooner, your MEV sidecar can wait longer before choosing a bid. Accelerate recommends the bid cutoff for the MEV sidecar you already run, MEV-Boost or Commit-Boost, so you capture that extra time without risking a missed slot. The number comes from slots you already proposed. Console does not change your infrastructure.

Both live in [Console](https://console.getoptimum.xyz/). This site is the runbook. Install details, every setting, and metrics are in the [gateway manual](/operate/run-the-gateway).

::: info
There is no Optimum-hosted multiaddr to point a client at. The client peers the gateway you started beside it. The peer id comes from that gateway.
:::
