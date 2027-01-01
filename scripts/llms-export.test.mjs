import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import {
  SITE_URL,
  TRADERS_PAGES,
  exportPage,
  generateLlmsExport,
  rewriteHref,
  transformMarkdown,
} from "./llms-export.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const endpoints = TRADERS_PAGES.find((page) => page.source === "traders/endpoints.md");

describe("Traders Markdown export", () => {
  it("covers every public Traders sidebar page", () => {
    assert.equal(TRADERS_PAGES.length, 14);
  });

  it("rewrites Traders links to absolute Markdown URLs and keeps HTML URLs for other pages", () => {
    assert.equal(
      rewriteHref("/traders/endpoints", endpoints),
      `${SITE_URL}/traders/endpoints.md`,
    );
    assert.equal(
      rewriteHref("/traders/", endpoints),
      `${SITE_URL}/traders/index.md`,
    );
    assert.equal(
      rewriteHref("/traders/hyperliquid/#quote", endpoints),
      `${SITE_URL}/traders/hyperliquid/index.md#quote`,
    );
    assert.equal(
      rewriteHref("/start/what-optimum-does", endpoints),
      `${SITE_URL}/start/what-optimum-does`,
    );
  });

  it("keeps headings, warnings, fences, tables, and version notes", async () => {
    const raw = await readFile(join(root, "traders/endpoints.md"), "utf8");
    const exported = exportPage(raw, endpoints);
    assert.match(exported.markdown, /^# Endpoints$/m);
    assert.match(exported.markdown, /Canonical HTML: https:\/\/docs\.getoptimum\.xyz\/traders\/endpoints/);
    assert.match(exported.markdown, /\| Region \| Metro code \|/);
    assert.match(exported.markdown, /v0\.3\.2/);
    assert.match(exported.markdown, /Diagram: Choose the nearest regional endpoint/);
    assert.doesNotMatch(exported.markdown, /<svg\b/);
    assert.match(
      exported.markdown,
      /\[Authentication]\(https:\/\/docs\.getoptimum\.xyz\/traders\/authentication\.md\)/,
    );
  });

  it("converts containers, diagram notes, and video markup", async () => {
    const multicast = TRADERS_PAGES.find(
      (page) => page.source === "traders/hyperliquid/multicast-receiver.md",
    );
    const multicastRaw = await readFile(join(root, multicast.source), "utf8");
    const multicastExport = exportPage(multicastRaw, multicast);
    assert.match(multicastExport.markdown, /> \*\*Optional integration path\*\*/);
    assert.doesNotMatch(multicastExport.markdown, /^:::/m);

    const overview = TRADERS_PAGES[0];
    const overviewRaw = await readFile(join(root, overview.source), "utf8");
    const overviewExport = exportPage(overviewRaw, overview);
    assert.match(overviewExport.markdown, /Copy the `ofk_` feed key/);
    assert.match(overviewExport.markdown, /Diagram: Subscribe in Console/);
    assert.match(overviewExport.markdown, /v3\.3\.0/);

    const benchmark = TRADERS_PAGES.find((page) => page.source === "traders/benchmark.md");
    const benchmarkRaw = await readFile(join(root, benchmark.source), "utf8");
    const benchmarkExport = exportPage(benchmarkRaw, benchmark);
    assert.match(
      benchmarkExport.markdown,
      /Poster: https:\/\/docs\.getoptimum\.xyz\/traders\/hlfeed-bench-poster\.png/,
    );
    assert.match(
      benchmarkExport.markdown,
      /File: https:\/\/docs\.getoptimum\.xyz\/traders\/hlfeed-bench-demo\.mp4/,
    );
    assert.doesNotMatch(benchmarkExport.markdown, /<video\b/);
  });

  it("leaves fenced code alone", () => {
    const page = endpoints;
    const transformed = transformMarkdown(
      "See [Endpoints](/traders/endpoints).\n\n```md\n[Endpoints](/traders/endpoints)\n<svg></svg>\n```\n",
      page,
    );
    assert.match(transformed, /\[Endpoints]\(https:\/\/docs\.getoptimum\.xyz\/traders\/endpoints\.md\)/);
    assert.match(transformed, /```md\n\[Endpoints]\(\/traders\/endpoints\)\n<svg><\/svg>\n```/);
  });

  it("excludes private files, drafts, SVG, Vue markup, and samples", async () => {
    const srcDir = await mkdtemp(join(tmpdir(), "llms-src-"));
    const outDir = await mkdtemp(join(tmpdir(), "llms-out-"));

    for (const page of TRADERS_PAGES) {
      const dest = join(srcDir, page.source);
      await mkdir(dirname(dest), { recursive: true });
      await writeFile(
        dest,
        `---\ntitle: ${page.nav}\ndescription: ${page.nav} page.\n---\n\n# ${page.nav}\n\nPublic copy.\n`,
      );
    }

    await writeFile(join(srcDir, "plan.md"), "# Internal planning note\n\nDo not publish.\n");
    await writeFile(join(srcDir, "README.md"), "# Repo readme\n");
    await mkdir(join(srcDir, "traders/_samples"), { recursive: true });
    await writeFile(
      join(srcDir, "traders/_samples/live.json.md"),
      "# Unapproved sample\n\nofk_live_sample\n",
    );
    await writeFile(
      join(srcDir, "traders/index.md"),
      [
        "---",
        "title: Overview",
        "description: Overview page.",
        "---",
        "",
        "# Overview",
        "",
        "<!-- internal note: do not ship -->",
        "",
        '<p class="traders-diagram-note">Copy the <code>ofk_</code> key.</p>',
        "",
        '<svg role="img" aria-label="Key then socket"><rect /></svg>',
        "",
        "<script setup>const secret = 1</script >",
        "<ClientOnly>hidden</ClientOnly>",
        "<!-<!-- hidden -->-> still-visible",
        '<p class="traders-diagram-note">Keep &amp;lt; and <code>ofk_</code>.</p>',
        "",
      ].join("\n"),
    );

    await generateLlmsExport({ srcDir, outDir });

    const overview = await readFile(join(outDir, "traders/index.md"), "utf8");
    assert.match(overview, /Copy the `ofk_` key/);
    assert.match(overview, /Diagram: Key then socket/);
    assert.match(overview, /Keep &lt; and `ofk_`/);
    assert.doesNotMatch(overview, /internal note/);
    assert.doesNotMatch(overview, /<!--/);
    assert.match(overview, /still-visible/);
    assert.doesNotMatch(overview, /<svg\b/);
    assert.doesNotMatch(overview, /<script\b/);
    assert.doesNotMatch(overview, /ClientOnly/);
    assert.doesNotMatch(overview, /secret/);

    await assert.rejects(readFile(join(outDir, "plan.md"), "utf8"));
    await assert.rejects(readFile(join(outDir, "README.md"), "utf8"));
    await assert.rejects(readFile(join(outDir, "traders/_samples/live.json.md"), "utf8"));

    const llms = await readFile(join(outDir, "llms.txt"), "utf8");
    const full = await readFile(join(outDir, "llms-full.txt"), "utf8");
    assert.doesNotMatch(llms, /plan\.md|README\.md|_samples|ofk_live_sample|Internal planning/);
    assert.doesNotMatch(full, /plan\.md|README\.md|_samples|ofk_live_sample|Internal planning/);
    assert.match(llms, /## Traders/);
    assert.match(full, new RegExp(`Scope: the ${TRADERS_PAGES.length} public Traders sidebar pages`));
  });

  it("fails when a Traders Markdown file is not on the allowlist", async () => {
    const srcDir = await mkdtemp(join(tmpdir(), "llms-extra-"));
    const outDir = await mkdtemp(join(tmpdir(), "llms-extra-out-"));
    for (const page of TRADERS_PAGES) {
      const dest = join(srcDir, page.source);
      await mkdir(dirname(dest), { recursive: true });
      await writeFile(dest, `---\ntitle: ${page.nav}\ndescription: x\n---\n\n# ${page.nav}\n`);
    }
    await writeFile(join(srcDir, "traders/draft.md"), "# Draft\n");
    await assert.rejects(
      generateLlmsExport({ srcDir, outDir }),
      /not on the public allowlist: traders\/draft\.md/,
    );
  });
});
