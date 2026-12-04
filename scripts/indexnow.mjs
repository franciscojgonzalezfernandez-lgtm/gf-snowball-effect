// Tells IndexNow engines (Bing, Yandex, Seznam, Naver…) about new and changed pages.
//
//   node scripts/indexnow.mjs prepare   before `vercel deploy`: writes the new manifest into the build
//                                       and lists the pages that changed against the live one
//   node scripts/indexnow.mjs submit    after the deploy is live: pings IndexNow with that list
//
// OUT (default .vercel/output/static) is the build to read. Never fails the deploy.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { site } from "../src/site.ts";
import {
  ENDPOINT,
  MANIFEST,
  changedUrls,
  fingerprint,
  payload,
  sitemapUrls,
} from "./lib/indexnow.mjs";

const OUT = process.env.OUT ?? ".vercel/output/static";
const PENDING = ".indexnow-pending.json";
const mode = process.argv[2];

async function prepare() {
  const urls = ["sitemap-index.xml", "sitemap-0.xml", "sitemap-1.xml"]
    .map((f) => join(OUT, f))
    .filter(existsSync)
    .flatMap((f) => sitemapUrls(readFileSync(f, "utf8")))
    .filter((u) => !u.endsWith(".xml"));
  const next = {};
  for (const url of urls) {
    const file = join(OUT, new URL(url).pathname, "index.html");
    if (existsSync(file)) next[url] = fingerprint(readFileSync(file, "utf8"));
  }
  let prev = null;
  try {
    const res = await fetch(`${site.url}/${MANIFEST}`);
    if (res.ok) prev = await res.json();
  } catch {}
  const changed = changedUrls(next, prev);
  writeFileSync(join(OUT, MANIFEST), JSON.stringify(next));
  writeFileSync(PENDING, JSON.stringify(changed));
  console.log(
    `IndexNow: ${urls.length} pages, ${changed.length} new or changed${prev ? "" : " (no live manifest yet)"}`,
  );
  for (const u of changed) console.log(`  ${u}`);
}

async function submit() {
  if (!existsSync(PENDING)) return console.log("IndexNow: nothing prepared");
  const urls = JSON.parse(readFileSync(PENDING, "utf8"));
  if (!urls.length) return console.log("IndexNow: no changed pages");
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload(site.url, site.indexNowKey, urls)),
  });
  // 200 OK and 202 Accepted are both success; anything else is logged, not fatal.
  console.log(
    `IndexNow: submitted ${urls.length} URL(s), HTTP ${res.status} ${await res.text()}`.trim(),
  );
  if (res.status >= 400) process.exitCode = 1;
}

if (mode === "prepare") await prepare();
else if (mode === "submit") await submit();
else {
  console.error("usage: node scripts/indexnow.mjs prepare|submit");
  process.exit(2);
}
