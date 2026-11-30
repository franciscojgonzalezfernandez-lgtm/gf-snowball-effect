# Domain study — T-1

_Date: 2026-11-29 · Status: **DECIDED** — primary domain `gfsnowballeffect.ch` (founder decision, also used for email)_

> **Update 2026-11-30:** the domain actually bought is **`gf-snowball-effect.ch`** (hyphenated, Vercel registrar). The analysis below still applies; read `gfsnowballeffect` as `gf-snowball-effect`. Email: `hello@gf-snowball-effect.ch`, sent through Resend on the root domain (Resend's bounce/SPF records live on the `send.` subdomain, so the root MX stays free for a mailbox).

## 0. Decision & consequences

- **Primary:** `https://gfsnowballeffect.ch/{en,de,es}/`; `www` → apex 301. Email `hello@gfsnowballeffect.ch`; Resend sends from `mail.gfsnowballeffect.ch`.
- **Defensive (recommended):** `gfsnowballeffect.com` → 301 to `.ch` (stops anyone else taking the `.com` and catches people who type `.com`). Optional: `snowballeffect.ch` → 301.
- **Making up for the `.ch` Swiss-only signal in DE/AT/ES/international search results** (now a build requirement):
  - `hreflang` `de` (one German version serves CH, DE and AT), `es`, `en` and `x-default` on every page, with no country-specific German copies (they would be near-duplicates)
  - content written for each market, not just translated (DE keyword research for Germany and Austria, not only Switzerland)
  - backlinks and listings from DE/AT/ES/international sources (Clutch, GoodFirms, DE directories, guest posts)
  - `areaServed` in structured data listing CH, DE, AT, ES and worldwide
- **Revisit trigger:** if DE/AT/ES traffic stays weak 6–9 months after launch, consider a `.com` for the international locales.

The original analysis follows.

## 1. Availability (WHOIS + DNS check, 2026-11-29)

| Domain | Status | Notes |
|---|---|---|
| `gfsnowballeffect.com` | ✅ free | Exact brand match |
| `gfsnowballeffect.ch` | ✅ free | Exact brand match, Swiss |
| `snowballeffect.ch` | ✅ free | Short, premium-feeling, generic phrase |
| `snowball-effect.ch` | ✅ free | Hyphen variant |
| `snowballeffect.swiss` | ✅ free | `.swiss` requires Swiss-registered business + application to OFCOM |
| `itsnowballeffect.ch` | ✅ free | |
| `itsnowballeffect.com` | ✅ free | |
| `it-snowballeffect.ch` | ✅ free | |
| `gf-snowballeffect.ch` | ✅ free | |
| `gfsnowball.ch` / `.com` | ✅ free | Short alias candidates |
| `snowballeffect.io` | ✅ free | Tech-flavoured, no geo meaning |
| `snowballeffect.com` | ❌ taken | Registered since 2003 (Namecheap, behind Cloudflare) |
| `snowballeffect.de` / `.at` / `.es` / `.li` | ❌ taken | |
| `gfsnowballeffect.de` | ❌ taken | Registered/changed 2026-08-04 — check whether this is yours |
| `snowballeffect.agency` / `.digital` | ? | WHOIS gave no answer; check in the Vercel domain search |

> Availability changes fast — re-check at purchase time.

## 2. Evaluation criteria

1. **Brand match** — the legal and visual brand is *GF Snowball Effect*. A domain that matches the name exactly strengthens entity recognition by Google's Knowledge Graph and by LLMs (GEO): name ↔ domain ↔ `Organization` schema ↔ `sameAs` profiles all line up.
2. **Geotargeting** — Google treats a ccTLD (`.ch`) as targeting that country, and Search Console's country-targeting override no longer exists. A `.ch` site is a strong signal for Swiss results and a **weaker** one for Germany, Austria, Spain and international results. A gTLD (`.com`) is neutral, and we target countries with `hreflang` (`de-CH`, `de-DE`, `de-AT`, `es-ES`, `en`) plus localized content.
3. **Distinctiveness / ownability** — "snowball effect" is a generic phrase (finance, psychology). Its search results are full of encyclopedia and finance pages, so the brand can never own the plain phrase. The **"GF"** prefix makes the name distinctive: it is searchable, easier to trademark and unambiguous for LLMs.
4. **Readability** — `itsnowballeffect` reads as *"it's snowball effect"* or *"its nowball effect"*. It is ambiguous when spoken, and the "IT" label boxes the brand into IT only, while the offer also covers marketing, SEO/GEO and AI. **Not recommended.**
5. **Trademark risk** — the US mark **SNOWBALL EFFECT** (The Snowball Effect Group, LLC, filed 2024-09-13, classes 35 and 41) covers advertising and business services. It is US-only, so the direct risk in CH/EU is low, but it adds to the case for the distinctive "GF Snowball Effect". **Action:** search Swissreg (IGE) and EUIPO TMview before launch, and consider filing "GF Snowball Effect" in CH, class 35/42.
6. **Length / email** — `hello@gfsnowballeffect.com` is 16 characters before the TLD. That is acceptable, but a short alias is useful for print and business cards.

## 3. Scenarios

| Option | Primary | Pros | Cons |
|---|---|---|---|
| **A (recommended)** | `gfsnowballeffect.com` | Exact brand; neutral for DE/AT/ES/international (Germany is the largest DACH market); one authority for all 3 locales | No built-in Swiss signal; we compensate with `de-CH` hreflang, CHF, a Swiss address in `LocalBusiness` schema, a Google Business Profile in CH and Swiss directories (local.ch, search.ch) |
| B | `gfsnowballeffect.ch` | Exact brand; strongest trust and ranking in Swiss results; Swiss positioning | Weaker in DE/AT/ES/international search results; a later migration to `.com` costs rankings |
| C | `snowballeffect.ch` | Short, memorable, premium | Doesn't match the "GF" brand; generic, so weak entity signal; same geo limits as B |

**Pick B only if** most target clients will be in Switzerland for the next 2–3 years. If DE/AT/ES clients matter (the PRD says DACH plus Spain), A is safer.

## 4. Recommendation

1. **Buy `gfsnowballeffect.com`** as the primary domain (served via Vercel; site at `https://gfsnowballeffect.com/{en,de,es}/`, with `www` → apex 301).
2. **Buy `gfsnowballeffect.ch`** as a defensive domain with a 301 → `.com`. It can go on Swiss print material.
3. **Optionally buy `snowballeffect.ch`** (cheap, free, premium-sounding) as a defensive domain and short redirect, so a competitor can't take it.
4. Skip `itsnowballeffect.*`.
5. Email: `hello@gfsnowballeffect.com`, sending via Resend from a subdomain (`mail.gfsnowballeffect.com`) to protect the root domain's reputation.
6. Before launch: trademark search (Swissreg + TMview) and a Google Business Profile in Switzerland.

Estimated cost: about CHF 10–20 per domain per year (check the exact Vercel prices at checkout).

## Sources
- WHOIS/DNS lookups run 2026-11-29 (whois.nic.ch, Verisign, DENIC, nic.at, nic.es)
- [Search Engine Land — 56% of Google's top three positions held by ccTLDs](https://searchengineland.com/study-56-of-googles-top-three-positions-are-held-by-cctlds-439988)
- [EWM — multilingual sites in Switzerland, best practices](https://ewm.swiss/en/blog/sites-multilingues-en-suisse-les-bonnes-pratiques-pour-une-architecture-efficace)
- [Curiaweb — choosing the right domain extension](https://www.curiaweb.ch/en/choosing-the-right-domain-extension)
- [Trademarkdir — SNOWBALL EFFECT (US serial 98748828)](https://trademarkdir.com/trademark/snowball-effect-98748828)
- [Justia — The Snowball Effect Group, LLC trademarks](https://trademark.justia.com/owners/the-snowball-effect-group-llc-6158579)
