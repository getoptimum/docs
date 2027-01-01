import { spawn } from "node:child_process";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Public Traders pages, in sidebar order. The Markdown export reads this list
// and nothing else, so a file that is not here never becomes a public .md URL.
export const SITE_URL = "https://docs.getoptimum.xyz";

export const TRADERS_PAGES = [
  {
    source: "traders/index.md",
    htmlPath: "/traders/",
    mdPath: "/traders/index.md",
    section: "Start",
    nav: "Overview",
  },
  {
    source: "traders/authentication.md",
    htmlPath: "/traders/authentication",
    mdPath: "/traders/authentication.md",
    section: "Start",
    nav: "Authentication",
  },
  {
    source: "traders/endpoints.md",
    htmlPath: "/traders/endpoints",
    mdPath: "/traders/endpoints.md",
    section: "Start",
    nav: "Endpoints",
  },
  {
    source: "traders/hyperliquid/index.md",
    htmlPath: "/traders/hyperliquid/",
    mdPath: "/traders/hyperliquid/index.md",
    section: "Hyperliquid",
    nav: "The feeds",
  },
  {
    source: "traders/hyperliquid/quick-start.md",
    htmlPath: "/traders/hyperliquid/quick-start",
    mdPath: "/traders/hyperliquid/quick-start.md",
    section: "Hyperliquid",
    nav: "Quick start",
  },
  {
    source: "traders/hyperliquid/client-library.md",
    htmlPath: "/traders/hyperliquid/client-library",
    mdPath: "/traders/hyperliquid/client-library.md",
    section: "Hyperliquid",
    nav: "Client library",
  },
  {
    source: "traders/hyperliquid/multicast-receiver.md",
    htmlPath: "/traders/hyperliquid/multicast-receiver",
    mdPath: "/traders/hyperliquid/multicast-receiver.md",
    section: "Hyperliquid",
    nav: "Multicast receiver",
  },
  {
    source: "traders/robinhood-chain/index.md",
    htmlPath: "/traders/robinhood-chain/",
    mdPath: "/traders/robinhood-chain/index.md",
    section: "Robinhood Chain",
    nav: "Overview",
  },
  {
    source: "traders/robinhood-chain/quick-start.md",
    htmlPath: "/traders/robinhood-chain/quick-start",
    mdPath: "/traders/robinhood-chain/quick-start.md",
    section: "Robinhood Chain",
    nav: "Quick start",
  },
  {
    source: "traders/hyperliquid/wire-format.md",
    htmlPath: "/traders/hyperliquid/wire-format",
    mdPath: "/traders/hyperliquid/wire-format.md",
    section: "Reference",
    nav: "Hyperliquid wire format",
  },
  {
    source: "traders/robinhood-chain/messages.md",
    htmlPath: "/traders/robinhood-chain/messages",
    mdPath: "/traders/robinhood-chain/messages.md",
    section: "Reference",
    nav: "Robinhood Chain messages",
  },
  {
    source: "traders/benchmark.md",
    htmlPath: "/traders/benchmark",
    mdPath: "/traders/benchmark.md",
    section: "Performance",
    nav: "Benchmark",
  },
  {
    source: "traders/help/troubleshoot.md",
    htmlPath: "/traders/help/troubleshoot",
    mdPath: "/traders/help/troubleshoot.md",
    section: "Support",
    nav: "Troubleshoot",
  },
  {
    source: "traders/ai-features.md",
    htmlPath: "/traders/ai-features",
    mdPath: "/traders/ai-features.md",
    section: "Support",
    nav: "AI & Markdown",
  },
];

export const EXCLUDED_SOURCES = ["README.md", "plan.md", "traders/_samples"];

export function htmlUrl(page, siteUrl = SITE_URL) {
  return `${siteUrl}${page.htmlPath}`;
}

export function mdUrl(page, siteUrl = SITE_URL) {
  return `${siteUrl}${page.mdPath}`;
}

export function pageBySource(relativePath) {
  return TRADERS_PAGES.find((page) => page.source === relativePath) ?? null;
}

export function pageByHtmlPath(pathname) {
  const normalized = normalizeHtmlPath(pathname);
  return TRADERS_PAGES.find((page) => page.htmlPath === normalized) ?? null;
}

function normalizeHtmlPath(pathname) {
  if (!pathname || pathname === "/") return "/";
  const trimmed = pathname.replace(/\/+$/, "");
  if (trimmed === "/traders") return "/traders/";
  if (trimmed === "/traders/hyperliquid") return "/traders/hyperliquid/";
  if (trimmed === "/traders/robinhood-chain")
    return "/traders/robinhood-chain/";
  return trimmed;
}

const FENCE = /^(```|~~~)/;

export async function generateLlmsExport({
  srcDir,
  outDir,
  siteUrl = SITE_URL,
  title = "Optimum Docs",
  description = "Run an Optimum gateway for Ethereum validators, or subscribe to low-latency Hyperliquid and Robinhood Chain feeds in Optimum for Traders.",
} = {}) {
  if (!srcDir || !outDir) {
    throw new Error("generateLlmsExport needs srcDir and outDir");
  }

  await assertAllowlistSources(srcDir);
  await assertNoUnlistedTradersMarkdown(srcDir);

  const pages = [];
  for (const page of TRADERS_PAGES) {
    const raw = await readFile(join(srcDir, page.source), "utf8");
    const exported = exportPage(raw, page, siteUrl);
    assertCleanExport(exported.markdown, page.source);
    const dest = join(outDir, page.mdPath.replace(/^\//, ""));
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, exported.markdown);
    if (page.mdPath.endsWith("/index.md")) {
      const alias = join(
        outDir,
        `${page.mdPath.slice(1, -"/index.md".length)}.md`,
      );
      await mkdir(dirname(alias), { recursive: true });
      await writeFile(alias, exported.markdown);
    }
    pages.push({ ...page, ...exported });
  }

  await writeFile(
    join(outDir, "llms.txt"),
    renderRootLlms({ title, description, siteUrl, pages }),
  );
  await writeFile(
    join(outDir, "traders", "llms.txt"),
    renderTradersLlms({ siteUrl, pages }),
  );
  await writeFile(
    join(outDir, "llms-full.txt"),
    renderLlmsFull({ siteUrl, pages }),
  );

  return pages;
}

export function exportPage(raw, page, siteUrl = SITE_URL) {
  const { data, body } = parseFrontmatter(raw);
  const title = data.title || firstHeading(body) || page.nav;
  const description = data.description || "";
  const markdownBody = transformMarkdown(body, page, siteUrl);
  const header = [
    description ? `> ${description}` : null,
    "",
    `Canonical HTML: ${htmlUrl(page, siteUrl)}`,
    `Markdown: ${mdUrl(page, siteUrl)}`,
    "",
    "",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const markdown = `${header}${markdownBody.trim()}\n`;
  return { title, description, markdown, body: markdownBody };
}

export function transformMarkdown(body, page, siteUrl = SITE_URL) {
  return mapOutsideFences(body, (chunk) => {
    let text = chunk;
    text = stripHtmlComments(text);
    text = convertContainers(text);
    text = convertDiagramNotes(text);
    text = convertSvg(text, page.source);
    text = convertVideo(text, siteUrl);
    text = stripVueMarkup(text);
    text = rewriteLinks(text, page, siteUrl);
    return text;
  });
}

export function parseFrontmatter(raw) {
  if (!raw.startsWith("---\n")) return { data: {}, body: raw };
  const end = raw.indexOf("\n---\n", 4);
  if (end === -1) return { data: {}, body: raw };
  const data = {};
  for (const line of raw.slice(4, end).split("\n")) {
    const match = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!match) continue;
    data[match[1]] = unquote(match[2]);
  }
  return { data, body: raw.slice(end + 5) };
}

function unquote(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function firstHeading(body) {
  const match = body.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : "";
}

function mapOutsideFences(text, fn) {
  const lines = text.split("\n");
  const out = [];
  let buf = [];
  let fence = null;

  const flush = () => {
    if (buf.length === 0) return;
    out.push(fn(buf.join("\n")));
    buf = [];
  };

  for (const line of lines) {
    if (!fence && FENCE.test(line)) {
      flush();
      fence = line.match(FENCE)[1];
      out.push(line);
      continue;
    }
    if (fence) {
      out.push(line);
      if (line.startsWith(fence)) fence = null;
      continue;
    }
    buf.push(line);
  }
  flush();
  return out.join("\n");
}

function stripHtmlComments(text) {
  let out = text;
  while (out.includes("<!--")) {
    const next = stripHtmlCommentsOnce(out);
    if (next === out) return next.replaceAll("<!--", "");
    out = next;
  }
  return out;
}

function stripHtmlCommentsOnce(text) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const start = text.indexOf("<!--", i);
    if (start === -1) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, start);
    const end = text.indexOf("-->", start + 4);
    if (end === -1) {
      out += text.slice(start + 4);
      break;
    }
    i = end + 3;
  }
  return out;
}

function convertContainers(text) {
  return text.replace(
    /^::: ?([A-Za-z]+)?[ \t]*([^\n]*)\n([\s\S]*?)^:::[ \t]*$/gm,
    (_, kind, title, inner) => {
      const label = (title || kind || "").trim();
      const quoted = inner
        .trim()
        .split("\n")
        .map((line) => (line ? `> ${line}` : ">"))
        .join("\n");
      return label ? `> **${label}**\n>\n${quoted}` : quoted;
    },
  );
}

function convertDiagramNotes(text) {
  return text.replace(
    /<p class="traders-diagram-note">([\s\S]*?)<\/p>/g,
    (_, inner) => `${htmlToMarkdown(inner)}\n`,
  );
}

function convertSvg(text, source) {
  return replaceElements(text, "svg", (svg) => {
    const label = svg.match(/\baria-label="([^"]+)"/);
    if (!label) {
      throw new Error(`${source}: SVG diagram is missing aria-label`);
    }
    return `Diagram: ${decodeEntities(label[1])}\n`;
  });
}

function convertVideo(text, siteUrl) {
  return replaceElements(text, "video", (video) => {
    const poster = video.match(/\bposter="([^"]+)"/);
    const source = video.match(/<source\b[^>]*\bsrc="([^"]+)"/);
    const lines = ["Video: recorded demonstration, for illustration only."];
    if (poster) lines.push(`Poster: ${absoluteAsset(poster[1], siteUrl)}`);
    if (source) lines.push(`File: ${absoluteAsset(source[1], siteUrl)}`);
    return `${lines.join("\n")}\n`;
  });
}

function stripVueMarkup(text) {
  let out = text;
  for (const name of ["script", "style"]) {
    while (out.toLowerCase().includes(`<${name}`)) {
      const next = stripElement(out, name);
      out = next === out ? stripNeedle(next, `<${name}`) : next;
    }
  }
  return stripTagsByName(
    out,
    new Set(["clientonly", "template", "script", "style"]),
  );
}

function htmlToMarkdown(html) {
  return decodeEntities(
    stripAllTags(replaceCodeTags(html)).replace(/\s+/g, " ").trim(),
  );
}

function decodeEntities(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

function stripNeedle(text, needle) {
  let out = text;
  const lowerNeedle = needle.toLowerCase();
  while (true) {
    const at = out.toLowerCase().indexOf(lowerNeedle);
    if (at === -1) return out;
    out = `${out.slice(0, at)}${out.slice(at + needle.length)}`;
  }
}

function findOpenTag(text, from, name) {
  const lower = text.toLowerCase();
  const needle = `<${name}`;
  let i = from;
  while (i < text.length) {
    const at = lower.indexOf(needle, i);
    if (at === -1) return -1;
    const next = lower[at + needle.length];
    if (next === undefined || next === ">" || next === "/" || /\s/.test(next))
      return at;
    i = at + needle.length;
  }
  return -1;
}

function replaceElements(text, name, onBlock) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const start = findOpenTag(text, i, name);
    if (start === -1) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, start);
    const closeNeedle = `</${name}`;
    const closeAt = text.toLowerCase().indexOf(closeNeedle, start + 1);
    if (closeAt === -1) {
      out += text.slice(start);
      break;
    }
    const gt = text.indexOf(">", closeAt + closeNeedle.length);
    const end = gt === -1 ? text.length : gt + 1;
    out += onBlock(text.slice(start, end));
    i = end;
  }
  return out;
}

function stripElement(text, name) {
  let out = text;
  while (true) {
    const start = findOpenTag(out, 0, name);
    if (start === -1) return out;
    const closeNeedle = `</${name}`;
    const closeAt = out.toLowerCase().indexOf(closeNeedle, start + 1);
    if (closeAt === -1) {
      const gt = out.indexOf(">", start);
      out =
        gt === -1
          ? out.slice(0, start)
          : `${out.slice(0, start)}${out.slice(gt + 1)}`;
      continue;
    }
    const gt = out.indexOf(">", closeAt + closeNeedle.length);
    out = `${out.slice(0, start)}${gt === -1 ? "" : out.slice(gt + 1)}`;
  }
}

function stripTagsByName(text, names) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const lt = text.indexOf("<", i);
    if (lt === -1) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, lt);
    const gt = text.indexOf(">", lt + 1);
    if (gt === -1) {
      out += text.slice(lt);
      break;
    }
    const raw = text
      .slice(lt + 1, gt)
      .trim()
      .replace(/^\//, "");
    const tag = raw.split(/\s/)[0].toLowerCase();
    if (!names.has(tag)) out += text.slice(lt, gt + 1);
    i = gt + 1;
  }
  return out;
}

function replaceCodeTags(html) {
  let out = "";
  let i = 0;
  const lower = html.toLowerCase();
  while (i < html.length) {
    const start = findOpenTag(html, i, "code");
    if (start === -1) {
      out += html.slice(i);
      break;
    }
    out += html.slice(i, start);
    const openEnd = html.indexOf(">", start);
    if (openEnd === -1) {
      out += html.slice(start);
      break;
    }
    const closeAt = lower.indexOf("</code", openEnd + 1);
    if (closeAt === -1) {
      out += html.slice(openEnd + 1);
      break;
    }
    const closeEnd = html.indexOf(">", closeAt);
    out += `\`${html.slice(openEnd + 1, closeAt)}\``;
    i = closeEnd === -1 ? html.length : closeEnd + 1;
  }
  return out;
}

function stripAllTags(text) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const lt = text.indexOf("<", i);
    if (lt === -1) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, lt);
    const gt = text.indexOf(">", lt + 1);
    if (gt === -1) break;
    i = gt + 1;
  }
  return out;
}

function pathOnSite(url, siteUrl = SITE_URL) {
  try {
    const parsed = new URL(url);
    if (parsed.origin !== new URL(siteUrl).origin) return null;
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return null;
  }
}

function rewriteLinks(text, page, siteUrl) {
  return text.replace(
    /(!?\[[^\]]*]\()([^)\s]+)((?:\s+"[^"]*")?\))/g,
    (_, start, href, end) => {
      return `${start}${rewriteHref(href, page, siteUrl)}${end}`;
    },
  );
}

export function rewriteHref(href, page, siteUrl = SITE_URL) {
  if (!href || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) return href;
  if (href.startsWith("#")) return `${mdUrl(page, siteUrl)}${href}`;

  const hashIndex = href.indexOf("#");
  const path = hashIndex === -1 ? href : href.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : href.slice(hashIndex);
  const resolved = path.startsWith("/")
    ? path
    : resolveRelative(page.htmlPath, path);
  const traders = pageByHtmlPath(resolved);
  if (traders) return `${mdUrl(traders, siteUrl)}${hash}`;
  return `${siteUrl}${resolved}${hash}`;
}

function resolveRelative(fromHtmlPath, relativePath) {
  const base = fromHtmlPath.endsWith("/")
    ? fromHtmlPath
    : fromHtmlPath.replace(/\/[^/]+$/, "/");
  const parts = `${base}${relativePath}`.split("/");
  const out = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  const joined = `/${out.join("/")}`;
  return relativePath.endsWith("/") ? `${joined}/` : joined;
}

function absoluteAsset(path, siteUrl) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

function assertCleanExport(markdown, source) {
  const banned = [
    [/<svg\b/i, "raw SVG"],
    [/<script\b/i, "script markup"],
    [/<video\b/i, "video markup"],
    [/<\/?(?:ClientOnly|template)\b/i, "Vue markup"],
    [/^:::/m, "unconverted container"],
    [/plan\.md/, "plan.md"],
    [/traders\/_samples/, "unapproved samples"],
  ];
  for (const [pattern, label] of banned) {
    if (pattern.test(markdown)) {
      throw new Error(`${source}: exported Markdown still contains ${label}`);
    }
  }
}

async function assertAllowlistSources(srcDir) {
  for (const page of TRADERS_PAGES) {
    try {
      await readFile(join(srcDir, page.source), "utf8");
    } catch {
      throw new Error(`Allowlisted Traders page is missing: ${page.source}`);
    }
  }
}

async function assertNoUnlistedTradersMarkdown(srcDir) {
  const allowed = new Set(TRADERS_PAGES.map((page) => page.source));
  const found = await listMarkdown(join(srcDir, "traders"), srcDir);
  const extra = found.filter((file) => {
    if (allowed.has(file)) return false;
    return !EXCLUDED_SOURCES.some(
      (excluded) => file === excluded || file.startsWith(`${excluded}/`),
    );
  });
  if (extra.length > 0) {
    throw new Error(
      `Traders Markdown is not on the public allowlist: ${extra.join(", ")}`,
    );
  }
}

async function listMarkdown(dir, srcDir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error && error.code === "ENOENT") return [];
    throw error;
  }
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listMarkdown(full, srcDir)));
    } else if (entry.name.endsWith(".md")) {
      files.push(relative(srcDir, full).split("\\").join("/"));
    }
  }
  return files;
}

function renderRootLlms({ title, description, siteUrl, pages }) {
  const lines = [
    `# ${title}`,
    "",
    `> ${description}`,
    "",
    `Base URL: ${siteUrl}/`,
    "",
    "Markdown versions of the public Traders pages are listed below. Other documentation on this site remains HTML. HTML URLs are unchanged.",
    "",
    "## Traders",
    "",
    `- [Traders index](${siteUrl}/traders/llms.txt): Index of the public Traders Markdown pages`,
    `- [Full Traders Markdown](${siteUrl}/llms-full.txt): Concatenated Traders pages with section boundaries`,
    "",
  ];
  for (const page of pages) {
    lines.push(`- [${page.nav}](${mdUrl(page, siteUrl)}): ${page.description}`);
  }
  lines.push(
    "",
    "## Validators",
    "",
    `- [Introduction](${siteUrl}/): HTML overview of Optimum Console`,
    `- [What Optimum does](${siteUrl}/start/what-optimum-does): HTML start page for validator operators`,
    "",
  );
  return `${lines.join("\n")}\n`;
}

function renderTradersLlms({ siteUrl, pages }) {
  const overview = pages[0];
  const lines = [
    "# Optimum for Traders",
    "",
    `> ${overview.description}`,
    "",
    `Base URL: ${siteUrl}/traders/`,
    "",
    `This index covers the ${pages.length} public Traders sidebar pages. Each link is the Markdown version of that page. The HTML URL stays the canonical page.`,
    "",
  ];
  let section = "";
  for (const page of pages) {
    if (page.section !== section) {
      if (section) lines.push("");
      section = page.section;
      lines.push(`## ${section}`, "");
    }
    lines.push(
      `- [${page.nav}](${mdUrl(page, siteUrl)}): ${page.description} HTML: ${htmlUrl(page, siteUrl)}`,
    );
  }
  lines.push("");
  return `${lines.join("\n")}\n`;
}

function renderLlmsFull({ siteUrl, pages }) {
  const lines = [
    "# Optimum for Traders",
    "",
    "> Full Markdown export of the public Traders pages.",
    "",
    `Scope: the ${pages.length} public Traders sidebar pages. Validator docs, drafts, samples, and internal notes are not included. HTML URLs are unchanged.`,
    "",
    `Index: ${siteUrl}/traders/llms.txt`,
    "",
  ];
  for (const page of pages) {
    lines.push("---", "", `## ${page.nav}`, "", page.markdown.trim(), "");
  }
  return `${lines.join("\n")}\n`;
}

// CLI verification: `node scripts/llms-export.mjs [--check | --preview | --deployed | --base=URL]`
const INDEX_PATHS = ["/llms.txt", "/llms-full.txt", "/traders/llms.txt"];
const PAGE_PATHS = [
  ...TRADERS_PAGES.map((page) => page.mdPath),
  ...TRADERS_PAGES.filter((page) => page.mdPath.endsWith("/index.md")).map(
    (page) => `${page.mdPath.slice(0, -"/index.md".length)}.md`,
  ),
];
const HTML_PATHS = TRADERS_PAGES.map((page) => page.htmlPath);

async function checkDist(dist) {
  for (const path of [...INDEX_PATHS, ...PAGE_PATHS]) {
    const body = await readFile(join(dist, path.replace(/^\//, "")), "utf8");
    assertTextBody(path, body);
  }

  for (const page of TRADERS_PAGES) {
    const htmlFile = page.htmlPath.endsWith("/")
      ? join(dist, page.htmlPath.replace(/^\//, ""), "index.html")
      : join(dist, `${page.htmlPath.replace(/^\//, "")}.html`);
    const html = await readFile(htmlFile, "utf8");
    if (!html.includes("<html")) {
      throw new Error(`${page.htmlPath}: HTML page is missing from the build`);
    }
    if (!html.includes(`href="${mdUrl(page)}"`)) {
      throw new Error(
        `${page.htmlPath}: HTML head is missing alternate Markdown link`,
      );
    }
    if (!html.includes('rel="describedby"')) {
      throw new Error(
        `${page.htmlPath}: HTML head is missing describedby llms.txt link`,
      );
    }
  }

  const validatorHome = await readFile(join(dist, "index.html"), "utf8");
  if (validatorHome.includes("markdown-copy-buttons")) {
    throw new Error(
      "/: Traders Markdown buttons leaked onto the validator home page",
    );
  }

  const llms = await readFile(join(dist, "llms.txt"), "utf8");
  if (!llms.startsWith("# Optimum Docs\n") || !llms.includes("## Traders")) {
    throw new Error("llms.txt is missing its H1 or Traders section");
  }

  const full = await readFile(join(dist, "llms-full.txt"), "utf8");
  if (
    !full.includes(
      `Scope: the ${TRADERS_PAGES.length} public Traders sidebar pages`,
    )
  ) {
    throw new Error("llms-full.txt is missing its scope statement");
  }
  for (const page of TRADERS_PAGES) {
    if (!full.includes(`Canonical HTML: ${htmlUrl(page)}`)) {
      throw new Error(`llms-full.txt is missing ${page.source}`);
    }
  }

  await assertResolvableLinks(dist, async (url) => {
    const path = pathOnSite(url);
    if (!path) throw new Error(`${url}: linked URL is not on ${SITE_URL}`);
    if (/\.(?:md|txt|png|mp4)$/.test(path)) {
      await readFile(join(dist, path.replace(/^\//, "")), "utf8");
      return;
    }
    const htmlFile = path.endsWith("/")
      ? join(dist, path.replace(/^\//, ""), "index.html")
      : join(dist, `${path.replace(/^\//, "")}.html`);
    try {
      await readFile(htmlFile, "utf8");
    } catch {
      await readFile(join(dist, path.replace(/^\//, "")), "utf8");
    }
  });
}

async function checkHttp(dist, base) {
  for (const path of [...INDEX_PATHS, ...PAGE_PATHS]) {
    const response = await fetchWithTimeout(`${base}${path}`, {
      headers: { Accept: "text/markdown, text/plain;q=0.9, */*;q=0.1" },
    });
    const body = await response.text();
    if (response.status !== 200) {
      throw new Error(`${path}: expected 200, got ${response.status}`);
    }
    const type = response.headers.get("content-type") || "";
    if (type.includes("text/html")) {
      throw new Error(
        `${path}: served HTML (${type}), not a text Markdown or plain file`,
      );
    }
    if (
      type &&
      !/(text\/plain|text\/markdown|text\/x-markdown|application\/octet-stream)/i.test(
        type,
      )
    ) {
      throw new Error(`${path}: unsuitable content type ${type}`);
    }
    assertTextBody(path, body);
  }

  for (const path of HTML_PATHS) {
    const response = await fetchWithTimeout(`${base}${path}`);
    const body = await response.text();
    if (response.status !== 200) {
      throw new Error(`${path}: HTML URL expected 200, got ${response.status}`);
    }
    const type = response.headers.get("content-type") || "";
    if (!type.includes("text/html") || !body.includes("<html")) {
      throw new Error(
        `${path}: HTML URL did not return an HTML page (${type})`,
      );
    }
  }

  await assertResolvableLinks(dist, async (url) => {
    const path = pathOnSite(url);
    const local = path ? `${base}${path}` : url;
    const response = await fetchWithTimeout(local, { redirect: "follow" });
    if (response.status !== 200) {
      throw new Error(`${url}: linked resource returned ${response.status}`);
    }
    const type = response.headers.get("content-type") || "";
    const body = await response.text();
    if (local.endsWith(".md") || local.endsWith(".txt")) {
      if (
        type.includes("text/html") ||
        body.trimStart().startsWith("<!DOCTYPE html")
      ) {
        throw new Error(`${url}: linked Markdown fell back to HTML`);
      }
    }
  });
}

function assertTextBody(path, body) {
  const trimmed = body.trimStart();
  if (!trimmed) throw new Error(`${path}: empty body`);
  if (trimmed.startsWith("<!DOCTYPE html") || trimmed.startsWith("<html")) {
    throw new Error(`${path}: HTML error fallback`);
  }
  if (path.endsWith(".md") && !/^# /m.test(body)) {
    throw new Error(`${path}: Markdown page has no heading`);
  }
  if (path.endsWith("llms.txt") && !body.startsWith("# ")) {
    throw new Error(`${path}: llms.txt is missing the required H1`);
  }
  if (/<svg\b|<script\b|<video\b/.test(body)) {
    throw new Error(`${path}: exported file still contains raw markup`);
  }
}

async function assertResolvableLinks(dist, checkUrl) {
  const files = [
    join(dist, "llms.txt"),
    join(dist, "llms-full.txt"),
    join(dist, "traders/llms.txt"),
    ...TRADERS_PAGES.map((page) => join(dist, page.mdPath.replace(/^\//, ""))),
  ];
  const seen = new Set();
  for (const file of files) {
    const body = await readFile(file, "utf8");
    for (const match of body.matchAll(
      /\[[^\]]*]\((https:\/\/docs\.getoptimum\.xyz[^)\s]+)\)/g,
    )) {
      const url = match[1].split("#")[0];
      if (seen.has(url)) continue;
      seen.add(url);
      await checkUrl(url);
    }
    for (const match of body.matchAll(
      /^(?:Canonical HTML|Markdown|Poster|File|Index): (https:\/\/docs\.getoptimum\.xyz\S+)/gm,
    )) {
      const url = match[1];
      if (seen.has(url)) continue;
      seen.add(url);
      await checkUrl(url);
    }
  }
}

async function withPreview(root, fn) {
  const port = 4173;
  const child = spawn(
    process.execPath,
    [
      join(root, "node_modules/vitepress/bin/vitepress.js"),
      "preview",
      "--host",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    {
      cwd: root,
      detached: process.platform !== "win32",
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let output = "";
  child.stdout.on("data", (chunk) => {
    output += chunk;
  });
  child.stderr.on("data", (chunk) => {
    output += chunk;
  });
  try {
    await waitFor(`http://127.0.0.1:${port}/llms.txt`, child, () => output);
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await stopPreview(child);
  }
}

async function waitFor(url, child, output) {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`preview exited before serving ${url}\n${output()}`);
    }
    try {
      const response = await fetchWithTimeout(url, {}, 2000);
      await response.arrayBuffer();
      if (response.ok) return;
    } catch {
      // Preview is still starting.
    }
    await new Promise((resolveFn) => setTimeout(resolveFn, 250));
  }
  throw new Error(`preview did not serve ${url}\n${output()}`);
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  return fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });
}

async function stopPreview(child) {
  if (!child.pid || child.exitCode !== null) {
    child.stdout?.destroy();
    child.stderr?.destroy();
    return;
  }
  const kill = (signal) => {
    try {
      if (process.platform !== "win32") process.kill(-child.pid, signal);
      else child.kill(signal);
    } catch {
      try {
        child.kill(signal);
      } catch {
        // Preview already exited.
      }
    }
  };
  kill("SIGTERM");
  const exited = await Promise.race([
    new Promise((resolveFn) => child.once("exit", () => resolveFn(true))),
    new Promise((resolveFn) => setTimeout(() => resolveFn(false), 2000)),
  ]);
  if (!exited) kill("SIGKILL");
  child.stdout?.destroy();
  child.stderr?.destroy();
}

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const dist = join(root, ".vitepress/dist");
  const args = process.argv.slice(2);
  const baseFlag = args.find((arg) => arg.startsWith("--base="));
  try {
    if (args.includes("--preview")) {
      await withPreview(root, (base) => checkHttp(dist, base));
    } else if (args.includes("--deployed")) {
      await checkHttp(dist, SITE_URL);
    } else if (baseFlag) {
      await checkHttp(
        dist,
        baseFlag.slice("--base=".length).replace(/\/$/, ""),
      );
    } else {
      await checkDist(dist);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
