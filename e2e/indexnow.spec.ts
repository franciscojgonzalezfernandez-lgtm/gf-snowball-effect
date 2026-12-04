import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import {
  changedUrls,
  fingerprint,
  payload,
  sitemapUrls,
} from "../scripts/lib/indexnow.mjs";
import { site } from "../src/site";

test.describe("IndexNow", () => {
  test.skip(
    ({ isMobile }) => isMobile,
    "files and logic are viewport-independent",
  );

  test("the key file is served at the site root and holds the key", async ({
    request,
  }) => {
    expect(site.indexNowKey).toMatch(/^[a-f0-9]{32}$/);
    const res = await request.get(`/${site.indexNowKey}.txt`);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toMatch(/text\/plain/);
    expect((await res.text()).trim()).toBe(site.indexNowKey);
  });

  test("fingerprints ignore build noise but catch content changes", () => {
    const page = (main: string, asset = "a1b2") =>
      `<html><head><title>T</title><meta name="description" content="D"><script src="/_astro/x.${asset}.js"></script></head>` +
      `<body><main><h1>${main}</h1><style>.x{}</style></main></body></html>`;
    expect(fingerprint(page("Hello"))).toBe(fingerprint(page("Hello", "z9y8")));
    expect(fingerprint(page("Hello"))).not.toBe(
      fingerprint(page("Hello world")),
    );
    expect(
      fingerprint(page("Hello").replace('content="D"', 'content="E"')),
    ).not.toBe(fingerprint(page("Hello")));
  });

  test("only new and changed URLs are submitted, with the key location", () => {
    const prev = {
      "https://x.ch/a/": "1",
      "https://x.ch/b/": "2",
      "https://x.ch/gone/": "9",
    };
    const next = {
      "https://x.ch/a/": "1",
      "https://x.ch/b/": "3",
      "https://x.ch/c/": "4",
    };
    expect(changedUrls(next, prev)).toEqual([
      "https://x.ch/b/",
      "https://x.ch/c/",
    ]);
    expect(changedUrls(next, null)).toEqual(Object.keys(next));
    expect(
      payload(site.url, site.indexNowKey, [
        "https://gf-snowball-effect.ch/de/",
      ]),
    ).toEqual({
      host: "gf-snowball-effect.ch",
      key: site.indexNowKey,
      keyLocation: `${site.url}/${site.indexNowKey}.txt`,
      urlList: ["https://gf-snowball-effect.ch/de/"],
    });
  });

  test("prepare fingerprints every sitemap page of the build", async ({
    request,
  }) => {
    // Runs the real script on a copy of the build so the served output stays untouched.
    const out = mkdtempSync(join(tmpdir(), "indexnow-"));
    execFileSync("cp", ["-R", ".vercel/output/static/.", out]);
    execFileSync("node", ["scripts/indexnow.mjs", "prepare"], {
      env: { ...process.env, OUT: out },
      cwd: process.cwd(),
    });
    const manifest = JSON.parse(
      readFileSync(join(out, "indexnow.json"), "utf8"),
    );
    const locs = sitemapUrls(
      await (await request.get("/sitemap-0.xml")).text(),
    );
    expect(Object.keys(manifest).sort()).toEqual([...locs].sort());
    for (const hash of Object.values(manifest))
      expect(hash).toMatch(/^[a-f0-9]{16}$/);
  });
});
