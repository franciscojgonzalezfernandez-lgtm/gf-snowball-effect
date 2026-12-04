// IndexNow helpers: fingerprint built pages and work out which URLs changed since the last deploy.
import { createHash } from "node:crypto";

export const ENDPOINT = "https://api.indexnow.org/IndexNow";
/** Published with every production deploy; the next deploy diffs against it. */
export const MANIFEST = "indexnow.json";

/** `<loc>` entries of a sitemap. */
export function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

/**
 * Hash of what a search engine sees: title, meta description and the visible text of `<main>`.
 * Hashed asset names, scripts and styles change on every build, so they are left out.
 */
export function fingerprint(html) {
  const pick = (re) => html.match(re)?.[1] ?? "";
  const title = pick(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const description = pick(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const main = pick(/<main\b[^>]*>([\s\S]*?)<\/main>/i)
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return createHash("sha256")
    .update(`${title}\n${description}\n${main}`)
    .digest("hex")
    .slice(0, 16);
}

/** URLs that are new or whose fingerprint differs from the previous manifest. */
export function changedUrls(next, prev) {
  return Object.keys(next).filter((url) => prev?.[url] !== next[url]);
}

/** IndexNow accepts up to 10,000 URLs per request. */
export function payload(site, key, urls) {
  const { host } = new URL(site);
  return {
    host,
    key,
    keyLocation: `${site}/${key}.txt`,
    urlList: urls.slice(0, 10_000),
  };
}
