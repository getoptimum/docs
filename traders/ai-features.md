---
title: AI and Markdown access
description: Fetch Optimum for Traders documentation as clean Markdown, browse llms.txt indexes, or copy any page for an AI coding agent.
---

# AI and Markdown access

Optimum for Traders documentation is published as static Markdown alongside the HTML pages so AI coding agents, scripts, and developer tools can read it without parsing navigation chrome or SVG markup.

## Feature overview

| Feature | Access | Description |
| --- | --- | --- |
| Site index | `GET /llms.txt` | Root index linking to the Traders Markdown pages and Validator HTML overview |
| Traders index | `GET /traders/llms.txt` | Scoped index of every public Traders page with Markdown and canonical HTML URLs |
| Full Traders dump | `GET /llms-full.txt` | All public Traders pages concatenated with section boundaries |
| Per-page Markdown | Append `.md` to any Traders URL | Clean Markdown version of any Traders page, including index pages |
| Page actions | Top right of every Traders page | **Copy page**, **View as Markdown**, **Open in ChatGPT**, and **Open in Claude** |
| HTML discovery links | `<head>` on every Traders page | `rel="alternate" type="text/markdown"` and `rel="describedby"` pointing to `/traders/llms.txt` |

## `llms.txt` indexes

Start with an index so your agent fetches only the pages it needs:

```bash
# Site-wide index
curl https://docs.getoptimum.xyz/llms.txt

# Traders-only index
curl https://docs.getoptimum.xyz/traders/llms.txt

# All public Traders pages in one file
curl https://docs.getoptimum.xyz/llms-full.txt
```

## Per-page Markdown

Append `.md` to any Traders page URL to fetch its clean Markdown version. Directory index pages work with either `/index.md` or `<dir>.md`:

```bash
# Leaf page
curl https://docs.getoptimum.xyz/traders/endpoints.md

# Directory index (both forms work)
curl https://docs.getoptimum.xyz/traders/index.md
curl https://docs.getoptimum.xyz/traders.md
```

Each exported `.md` file:

* Preserves headings, tables, code fences, warnings, and version notes
* Includes the canonical HTML and Markdown URLs at the top
* Rewrites internal links to absolute `https://docs.getoptimum.xyz` URLs
* Replaces inline SVG diagrams with plain-text descriptions
* Excludes navigation chrome, Vue markup, drafts, and internal notes

HTML URLs are unchanged. Validator documentation on this site remains HTML.

## Page actions

Every Traders page includes a **Copy page** button in the top-right corner of the document:

* **Copy page** copies the page's clean Markdown to your clipboard.
* **View as Markdown** opens the raw `.md` file in a new tab.
* **Open in ChatGPT** and **Open in Claude** open a new tab pointing at the public `.md` URL.
