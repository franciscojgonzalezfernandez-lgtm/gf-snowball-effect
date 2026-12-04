# PRD — GF Snowball Effect Agency Portal

| | |
|---|---|
| **Product** | Agency portal for Gonzalez Fernandez Snowball Effect — **gf-snowball-effect.ch** |
| **Owner** | Javi González Fernández (founder) |
| **Status** | Draft v0.3 — 2026-12-02 |
| **Company founded** | July 2026, Zurich (the founder's own projects started January 2026) |
| **Legal seat / market** | Switzerland · primary market DACH (CH/DE/AT), secondary Spain + international |
| **Languages** | English (x-default), German (informal *du*), Spanish |
| **Currency** | CHF (EUR shown as secondary where useful) |
| **Stack** | Astro + Three.js + GSAP, deployed on Vercel (static + 1 serverless endpoint) |

---

## 1. Vision

A showcase site that **is itself the proof of what the agency sells**: visually striking, futuristic, extremely fast, and best-in-class at SEO and GEO (Generative Engine Optimization). A prospect who lands on it should think *"if their own site looks and ranks like this, they can do it for me"*.

**Brand concept — "the snowball effect":** small, consistent improvements (SEO, automation, AI, good software) compound into big growth. The logo already expresses it: a network sphere of connected nodes that accretes / disperses particles. The site turns this into its core visual mechanic: **the sphere grows and connects more nodes as the visitor scrolls through the story**.

## 2. Goals & success metrics

| Goal | Metric | Target (6 months post-launch) |
|---|---|---|
| Generate qualified leads | Completed wizard submissions / month | ≥ 8 |
| Lead quality | % of leads with budget + timeline filled and fitting services | ≥ 70 % |
| Organic visibility | Indexed pages ranking top-20 for target keywords (3 locales) | ≥ 30 keywords |
| GEO visibility | Brand cited in ChatGPT / Perplexity / Google AI Overviews for ≥ 5 target prompts | ≥ 5 |
| Performance | Lighthouse (mobile) Performance / SEO / A11y / Best Practices | ≥ 95 / 100 / ≥ 95 / 100 |
| Core Web Vitals (field, p75) | LCP / INP / CLS | < 2.0 s / < 200 ms / < 0.05 |
| Engagement | Avg. engaged time on home | ≥ 60 s |

### Non-goals (v1)
- No database, no user accounts, no client portal/login.
- No e-commerce or online payments.
- No CRM integration (leads go by email; CRM may come in v2).
- No headless CMS (content lives as MDX in the repo).

## 3. Target audience

| Persona | Description | Key need | Typical entry point |
|---|---|---|---|
| **SME owner** | 5–50 employees, DACH first (CH/DE/AT), also ES; outdated site, no SEO | "Get found and get clients online" | Google search ("SEO Agentur Schweiz…", "agencia SEO…"), AI assistant answer |
| **Marketing manager** | In-house, needs an external partner for SEO/GEO/ads | Measurable results, reporting, expertise | Blog article, LinkedIn, AI answer |
| **Founder / startup** | Needs an MVP or web app fast | Technical credibility, speed, price | Case studies, referral |
| **Operations lead** | Wants to introduce AI workflows/automation | Concrete use cases, ROI, data privacy (GDPR) | Service page "AI workflows", blog |

## 4. Positioning & voice

- **Agency voice ("we")** with a **visible founder** (name, photo, credentials: Bachelor's in Computer Engineering + MBA in Digital Marketing, certifications). The founder is the E-E-A-T anchor for Google and LLMs.
- Unique angle: **engineering + marketing under one roof** — the team that builds the product also makes it rank, convert and automate.
- Tone: confident, precise, no buzzword soup. Short sentences. Numbers over adjectives.
- Tagline candidates (to iterate):
  - EN: *"Small moves. Compounding growth."*
  - ES: *"Pequeños pasos. Crecimiento exponencial."*
  - DE: *"Kleine Schritte. Exponentielles Wachstum."*

## 5. Services (information architecture source)

| # | Service | Slug EN / DE / ES |
|---|---|---|
| 1 | Web & app development | `web-development` / `webentwicklung` / `desarrollo-web` |
| 2 | SEO (technical, on-page, local) | `seo` / `seo` / `seo` |
| 3 | GEO — visibility in AI search | `geo` / `geo` / `geo` |
| 4 | Digital marketing (SEM, social, analytics, CRO) | `digital-marketing` / `online-marketing` / `marketing-digital` |
| 5 | AI workflows & automation | `ai-automation` / `ki-automatisierung` / `automatizacion-ia` |
| 6 | IT consulting | `it-consulting` / `it-beratung` / `consultoria-it` |

**Pricing display:** every service shows an indicative **"from CHF X"** starting price so prospects can self-qualify (and so AI assistants can answer "how much does X cost?"). The final price is always set only after the founder reviews the full project scope with the client — the site must say this explicitly next to each price. Exact figures come from market research (task T-2).

## 6. Sitemap (per locale)

```
/{locale}/                         Home
/{locale}/{services}/              Services overview
/{locale}/{services}/{slug}/       Service detail ×6
/{locale}/{work}/                  Case studies index
/{locale}/{work}/{slug}/           Case study detail
/{locale}/{about}/                 About (agency + founder)
/{locale}/{blog}/                  Insights index (+ category filters)
/{locale}/{blog}/{slug}/           Article
/{locale}/{start}/                 Project wizard (lead qualification)
/{locale}/{contact}/               Simple contact + Calendly booking
/{locale}/legal/…                  Impressum / Aviso legal, Privacy, Cookies
/llms.txt, /llms-full.txt          GEO entry points
/sitemap-index.xml, /robots.txt
```

- Localized path segments (`/de/leistungen/`, `/es/servicios/`, `/en/services/`).
- Root `/` → language detection redirect (Accept-Language) with `x-default` page; user choice persisted in a cookie-free way (localStorage) and always overridable via switcher.
- Every page has its 3 equivalents linked via `hreflang`; missing translations fail the build.

## 7. Key pages — functional requirements

### 7.1 Home
1. **Hero** — full-viewport WebGL "snowball": instanced node sphere + connecting lines in brand colors, idle rotation, mouse/gyro parallax, particles drifting in from the right (mirrors logo). Headline + sub + primary CTA "Start your project" + secondary "See our work".
2. **Scroll story ("the effect")** — pinned section; as user scrolls, each step adds nodes to the sphere: *Build → Rank → Get cited by AI → Automate → Grow*. Each step = one service cluster.
3. **Services grid** — 6 cards, hover with node-glow micro-interaction.
4. **Proof** — selected case studies with metrics (e.g. "+240 % organic traffic").
5. **Process** — 4 steps (Discover → Plan → Build → Compound).
6. **Founder block** — photo, credentials, quote.
7. **Latest insights** — 3 newest posts.
8. **FAQ** — 6–8 answer-first Q&As (FAQPage schema; prime GEO material).
9. **Final CTA** — sphere reaches "full" state; CTA to wizard.

### 7.2 Service detail (template ×6)
Problem → what we do → deliverables → process → results/case → FAQ → CTA (wizard pre-filled with this service). Each ≥ 800 words of genuinely useful, answer-first content per locale.

### 7.3 Case studies
Client, industry, challenge, solution, stack, **quantified results**, testimonial. Template supports anonymized cases.

### 7.4 Blog / Insights (MDX)
Categories: SEO, GEO/AI search, Development, AI & automation, Marketing. Author byline (founder, `Person` schema), published/updated dates, TOC, reading time, related posts, RSS per locale. Not every post needs all 3 languages; untranslated posts don't emit hreflang for missing locales.

### 7.5 About
Agency story, why "Snowball Effect", founder bio + credentials, values, tools/stack logos, location / markets served.

**Status: live** at `/en/about/`, `/de/ueber-uns/`, `/es/sobre-nosotros/` (PRs #23, #24, #26, #27). Copy in `src/i18n/about.ts`; schema in `src/lib/seo/about.ts`. Sections in order:
1. **Hero:** headline "Engineering and marketing under one roof", answer-first lead (40–70 words), founder photo with caption.
2. **Why "Snowball Effect":** small improvements that compound; the logo sphere as the metaphor.
3. **Founder:** portrait, profile links (LinkedIn, GitHub, portfolio, `rel="me"`), bio, **Education** cards (Bachelor's in Computer Engineering, University of Granada, 2017; MBA in Digital Marketing, IMF Business School, 2022), **Certifications** (Claude 101 and Claude Code 101, Anthropic, 2026; Professional Scrum Master I, Scrum.org, 2020), language levels (Spanish native, English C1, German B1), career timeline (2017 University of Granada · 2018 Telefónica full-stack · 2022 Telefónica tech lead, Scrum Master and architect · 2026 founder).
4. **How we work:** four principles.
5. **Stack:** four groups (build, data and hosting, search and growth, AI). Each tool shows its brand logo in brand colour (`simple-icons`, CC0, inlined at build time); tools without a published logo get a coloured monogram tile.
6. **Markets:** Switzerland, Germany and Austria, Spain.
7. **CTA** to the project wizard.

**Photos:** two founder photos, cropped above the waist, straightened, evenly relit and placed on a navy studio background (local processing). Stored in `src/assets/about/`; the hero photo is also the page's `og:image`.

**Structured data:** `AboutPage` whose `mainEntity` is the founder `Person` (`@id` `/#founder`, also referenced by the Organization's `founder`): job title, image, `worksFor`, `alumniOf` (both schools), `hasCredential` (2 degrees + 2 certificates with issuer and year), languages, `sameAs` profiles. The Organization carries `foundingDate: 2026-07`.

**Source of truth for founder facts:** the founder's CV. Where it disagrees with the portfolio, the CV wins (decided 2026-12-02).

### 7.6 Project wizard — `/start` (core conversion)
Multi-step, branching form that qualifies the lead before it reaches us.

| Step | Content |
|---|---|
| 1. Needs | Multi-select services (cards with icons). Pre-selected from `?service=` |
| 2. Details | Branching questions per selected service, e.g. **Web**: new vs redesign, pages, features (i18n, booking, shop…); **SEO/GEO**: current site URL, markets, competitors; **AI**: processes to automate, tools in use; **Marketing**: channels, current spend |
| 3. Company | Company name, website, industry, size, country |
| 4. Timeline | ASAP / 1–3 months / 3–6 months / exploring |
| 5. Budget | Ranges in CHF (anchored to the "from CHF X" prices of the selected services) |
| 6. Contact | Name, email, phone (optional), preferred language, preferred contact channel, message, GDPR consent checkbox |
| 7. Summary | Review & edit, submit → success screen with next steps + **Calendly booking CTA** |

**Post-submit booking (Calendly):** the success screen shows a prominent button — EN *"Want to speed up your project? Book a call with us now"* / DE *"Willst du dein Projekt beschleunigen? Buch jetzt einen Termin mit uns"* / ES *"¿Quieres agilizar tu proyecto? Agenda una cita con nosotros ahora"*. It opens the Calendly popup widget, prefilled with the lead's name and email (and lead ID in UTM/custom answer so the call links to the brief). Calendly script is **loaded only on click** (no third-party JS before user action; keeps performance and privacy clean). The same link is included in the auto-reply email.

Requirements:
- Progress indicator; state persisted in `sessionStorage` (survives reload); back/forward navigation; keyboard accessible; works with JS animations off.
- Client + server validation (shared Zod schema).
- **Lead score** computed server-side (budget fit × timeline × service count × completeness) → `HOT / WARM / COLD` tag in email subject.
- On submit: email to agency (structured brief, HTML + plain text) **and** localized auto-reply to client with a summary of their answers.
- Anti-spam: honeypot + time-to-submit check + Cloudflare Turnstile (privacy-friendly, invisible) or Vercel BotID; IP rate limiting.
- Analytics events per step (funnel drop-off), no PII in analytics.

### 7.7 Legal
- Business seated in **Switzerland**: **Impressum** (Swiss UWG Art. 3 lit. s, also expected by DE/AT visitors), Privacy policy compliant with Swiss **revDSG/nFADP** *and* **EU GDPR** (EU visitors are targeted), Cookie/third-party notice (Calendly, Resend, Vercel, Turnstile listed as processors).
- Cookieless analytics → **no consent banner required**; if any tracking that requires consent is added later, a consent manager becomes mandatory.
- Legal texts reviewed by the founder (or a lawyer) before launch — not AI-final.

## 8. Design requirements

### 8.1 Brand tokens (derived from logo — to be refined in design phase)
| Token | Value (approx.) | Use |
|---|---|---|
| `--bg-deep` | `#050F24` | Page background |
| `--bg-navy` | `#0A1A3A` | Surfaces, cards |
| `--blue` | `#2F7BFF` | Primary accent, nodes |
| `--cyan` | `#22D3EE` | Highlight ("EFFECT"), CTAs, glow |
| `--white` | `#F4F8FF` | Text, bright nodes |
| `--muted` | `#8FA3C4` | Secondary text |

- **Dark-first** design (brand is dark navy). Light theme: not in v1.
- **Typography:** geometric sans echoing the logo wordmark (e.g. *Montserrat* / *Sora* / *Space Grotesk* for display, *Inter* for body). Self-hosted, subsetted, `font-display: swap`, preloaded.
- Wide letter-spacing uppercase labels (like "SNOWBALL EFFECT").
- Only a **raster** logo exists → we recreate it as **SVG** (full lockup, icon-only sphere, monochrome versions) + favicon set, and the same node geometry feeds the WebGL sphere (task T-3).

### 8.2 Motion & 3D
| Element | Tech | Notes |
|---|---|---|
| Hero sphere + scroll growth | Three.js (instanced meshes, custom shaders, bloom post-processing) | Lazy-loaded island after LCP; static AVIF/SVG poster as LCP element |
| Scroll choreography, pinning, reveals | GSAP + ScrollTrigger | Free since GSAP 3.13 (incl. SplitText) |
| Smooth scrolling | Lenis | Synced with ScrollTrigger |
| Page transitions | Astro View Transitions (ClientRouter) | Sphere persists across pages |
| Micro-interactions | CSS + GSAP | Magnetic buttons, node-glow hovers, kinetic headlines, desktop-only custom cursor |

Rules:
- `prefers-reduced-motion` → no smooth scroll, no pinning, static sphere.
- Adaptive quality: device tier detection (GPU, DPR, `navigator.hardwareConcurrency`, battery saver) → fewer nodes / no bloom / poster only on low-end.
- Pause rendering when hero is off-screen or tab hidden.
- No animation may block content readability or crawlability: **all text is server-rendered HTML**.

## 9. SEO requirements

- Static HTML for every page; semantic headings; one H1.
- Unique localized `<title>`, meta description, OG/Twitter image (auto-generated per page with brand template, per locale).
- `hreflang` (en, de, es, x-default) + self-canonical on every page.
- Sitemap per locale with `lastmod`; `robots.txt`.
- Structured data (JSON-LD): `Organization`/`ProfessionalService`, `WebSite`, `Person` (founder), `Service`, `BreadcrumbList`, `FAQPage`, `Article`/`BlogPosting`, `CaseStudy`-style `CreativeWork`.
- Keyword research per locale (not translated keywords — localized intent). DE ≠ ES ≠ EN.
- Internal linking: services ↔ case studies ↔ articles.
- Image pipeline: AVIF/WebP, responsive `srcset`, explicit dimensions, localized `alt`.
- IndexNow ping on deploy (Bing/Yandex), Google Search Console + Bing Webmaster per locale.
- 404 page localized; 301 redirect map file for future URL changes.

## 10. GEO (Generative Engine Optimization) requirements

- `/llms.txt` + `/llms-full.txt` per locale summarizing agency, services, pricing approach, contact.
- Answer-first content structure: each service/article opens with a 40–60 word direct answer, then depth.
- Explicit, quotable facts: numbers, definitions, comparison tables, dated statistics with sources.
- Strong entity signals: consistent NAP (name/address/phone), `sameAs` links (LinkedIn, GitHub, Google Business Profile, Clutch…), founder entity.
- `robots.txt` explicitly **allows** AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended).
- FAQ blocks on all key pages.
- Monthly GEO check: fixed prompt set in 3 languages tested on ChatGPT, Perplexity, Gemini, Google AI Overviews; results logged.

## 11. Internationalization

- Locales: `en`, `de`, `es`. **x-default: `en`** (DACH primary market, English as neutral fallback).
- All UI strings in typed dictionaries; MDX content per locale in content collections.
- Translation workflow: source written in ES/EN → AI-assisted **localization** (not literal) to the other locales → founder review → merge.
- German register: **informal *du***, consistently (UI, content, emails). DE copy uses Swiss-friendly spelling choices where it matters for `de-CH` keywords (e.g. "ss" instead of "ß" is acceptable; keyword research covers both de-CH and de-DE).
- Locale-aware formatting: dates, numbers, currency (CHF, Swiss number format `CHF 1'500` in DE).
- Language switcher keeps the user on the equivalent page.

## 12. Technical architecture

```
Astro (output: static + on-demand endpoint)
├─ src/pages/[locale]/…          static pages (SSG)
├─ src/pages/api/lead.ts          prerender = false → Vercel Function
├─ src/content/{blog,work,services}/{en,de,es}/*.mdx
├─ src/i18n/                      dictionaries, route map, helpers
├─ src/components/                Astro components (zero JS by default)
├─ src/islands/                   Hero3D (Three.js), Wizard (Preact/React), etc.
└─ public/                        fonts, llms.txt, favicons
```

| Concern | Choice |
|---|---|
| Framework | Astro (latest stable), TypeScript strict |
| Islands | Preact (or React) only where interactivity needed: wizard, hero canvas |
| Styling | Tailwind CSS v4 + CSS custom properties for tokens |
| 3D | Three.js (WebGL; WebGPU optional enhancement later) |
| Animation | GSAP + ScrollTrigger + SplitText, Lenis |
| Forms | Zod validation, Vercel Function, **Resend** for transactional email (react-email / MJML templates, localized) |
| Anti-spam | Honeypot + Turnstile/BotID + rate limit |
| Hosting | Vercel (static CDN + 1 function), preview deploy per PR |
| Analytics | Cookieless: Vercel Web Analytics + Speed Insights (or Plausible) |
| Quality gates (CI) | Typecheck, lint, Lighthouse CI budgets, link checker, hreflang/translation completeness check, Playwright smoke tests (wizard flow per locale), axe accessibility checks |
| Secrets | `RESEND_API_KEY`, `LEAD_TO_EMAIL`, `TURNSTILE_SECRET` via Vercel env vars |

### Performance budgets
- Initial JS (excluding 3D chunk) ≤ 80 KB gz; 3D chunk ≤ 250 KB gz, loaded after LCP/idle.
- Total page weight home ≤ 1.2 MB on first load (mobile).
- Fonts ≤ 2 files preloaded.

## 13. Accessibility
WCAG 2.2 AA: contrast on dark backgrounds verified, focus states visible (cyan ring), full keyboard wizard, `aria-live` for step changes, canvas marked decorative with text alternative, reduced motion honored.

## 14. Milestones

| # | Milestone | Output |
|---|---|---|
| M0 | Setup | Repo, Astro + Tailwind + i18n routing, Vercel project, CI |
| M1 | Design system & hero prototype | Tokens, type scale, components, **WebGL sphere prototype** + scroll story proof-of-concept |
| M2 | Core pages (ES + EN) | Home, services ×6, about, contact, legal |
| M3 | Project wizard | Branching form, `/api/lead`, Resend emails, anti-spam, scoring |
| M4 | DE localization + SEO/GEO layer | DE content, hreflang, schema, sitemaps, llms.txt, OG images |
| M5 | Blog + case studies | Collections, 3 launch articles per locale, 2–3 case studies |
| M6 | QA & launch | Lighthouse/CWV pass, a11y audit, cross-browser/device, Search Console, go-live |

## 15. Decisions log

| Date | Decision |
|---|---|
| 2026-11-29 | Astro + Vercel; static pages + 1 serverless endpoint; no DB, no CRM in v1 |
| 2026-11-29 | Multipage + MDX blog; agency "we" voice with visible founder |
| 2026-11-29 | Visual direction: "Snowball concept 3D" based on the logo's node sphere |
| 2026-11-29 | Leads via wizard → Resend email (agency + localized auto-reply) |
| 2026-11-29 | Legal seat Switzerland; primary market DACH; x-default EN; currency CHF |
| 2026-11-29 | German uses informal *du* |
| 2026-11-29 | 6 services, each with "from CHF X" indicative price; final price only after scope review |
| 2026-11-30 | T-2 pricing: mid-market "from" prices (see §16 T-2); service pages live at `/{locale}/{services}/{slug}/` |
| 2026-11-30 | First case studies: Ride Flumserberg, GEOMASTER, Sijôu (in development), JaviOS. Facts only from live sites and public READMEs; status badge shows live / beta / in development |
| 2026-12-01 | Legal pages live: imprint (entity data from the Ride Flumserberg imprint, contact via hello@) and revDSG/GDPR privacy policy. No cookies, so no cookie banner; processors listed: Vercel, Resend, Google (Gmail). Calendly/Turnstile to be added when enabled |
| 2026-12-02 | Contact page live: email and mobile as click-to-mail/call cards, languages, location, served markets and a CTA to the project wizard. ContactPage JSON-LD with an email + phone ContactPoint. No contact form (the wizard is the form); Calendly to be added when enabled |
| 2026-12-02 | About page live (§7.5): founder-led page with relit founder photos, education, certifications, career timeline, stack with brand logos, markets and CTA. `AboutPage` + `Person` JSON-LD linked to the Organization |
| 2026-12-02 | Founder facts follow the CV over the portfolio: Telefónica 2018 to 2025 (tech lead, Scrum Master and architect from 2022, mentoring six engineers); the "team of 30/40" claims were removed |
| 2026-12-02 | Company founding date: **July 2026** (verifiable); the founder's own projects started January 2026. Shown on About and as Organization `foundingDate` |
| 2026-12-03 | Share images: every page without its own image gets a generated 1200×630 card (`npm run build && npm run og`, output `public/og/`, rerun when titles change; E2E fails if one is missing). Speed: sphere skipped on software-only GPUs (`failIfMajorPerformanceCaveat`), story cards follow the sphere via transform, fonts preloaded. Lighthouse mobile home 51 → 95 (TBT 10.4 s → 20 ms, CLS 0.22 → 0), blog CLS 0.13 → 0 |
| 2026-12-03 | T-3 done: vector brand kit rebuilt from the raster logo (`npm run brand`): nodes and links traced from the original pixels, GF and small caps as constructed geometric glyphs. Lockup + icon in dark, on-light, white and navy; simplified small icon (header, favicon); favicon.svg/.ico, apple-touch-icon, 192/512/maskable icons, site.webmanifest; Organization `logo` (512 px PNG). Share cards use the vector lockup |
| 2026-12-04 | Bing Webmaster Tools set up (imported from Search Console, sitemap submitted). IndexNow: key file at `/<key>.txt` (key in `site.indexNowKey`); each production deploy fingerprints every sitemap page (title, description, `<main>` text), diffs against the live `/indexnow.json`, ships the new manifest and pings only new or changed URLs. Non-fatal if IndexNow is down |
| 2026-11-29 | Real case studies with metrics available for launch |
| 2026-11-29 | Calendly booking CTA after wizard submission |
| 2026-11-29 | Domain `gfsnowballeffect.ch` (site + email) — **superseded 2026-11-30: bought `gf-snowball-effect.ch`** (Vercel registrar); `.com` defensive redirect; hreflang `de`/`es`/`en` + x-default; DACH-wide content and backlinks to offset the .ch Swiss-only targeting |

## 16. Pending tasks

| ID | Task | Owner | Due |
|---|---|---|---|
| **T-1** | ✅ **Bought `gf-snowball-effect.ch`** on 2026-11-30 (Vercel registrar, attached to the Vercel project with `www` → apex 301). Originally decided `gfsnowballeffect.ch`; defensive `.com` still optional. See [domain-study.md](domain-study.md). Original scope: **Domain study & decision.** Compare candidates keeping the company name (e.g. `itsnowballeffect.ch`, `itsnowballeffect.com`, `gfsnowballeffect.ch/.com`, `snowballeffect.ch`). Criteria: brand match, `.ch` local trust/ranking signal for Swiss SERPs vs `.com` neutrality for DE/AT/ES/international, availability + price, length/spelling ("IT" prefix readability), trademark conflicts, email deliverability. Recommendation: one primary domain with `/en /de /es` paths, others 301 → primary. Buy via Vercel at first deploy. | Javi + Claude | Before M0 deploy |
| **T-2** | ✅ **Decided (2026-11-30): mid-market level**, excl. VAT: Web from CHF 4,900/project · SEO from CHF 900/month · GEO audit from CHF 1,500 · Digital marketing from CHF 900/month + ad spend · AI automation from CHF 2,500/workflow · IT consulting from CHF 160/hour. Benchmarks (Swiss vendor guides): KMU site CHF 2.5k–12k; SEO CHF 500–5k/month; GEO audit CHF 1.4k–2.5k; AI workflow CHF 1.5k–8k; senior consulting CHF 140–250/h. Source of truth: `src/i18n/services.ts`. | Javi + Claude | Before M2 |
| **T-3** | ✅ **Done 2026-12-03** (see decision log). **Logo vectorization.** Recreate raster logo as SVG lockup, icon-only sphere, mono variants, favicon/app icons; export node coordinates for the WebGL sphere. | Claude | M1 |
| **T-4** | **Case studies intake.** Per case: client, permission, challenge, solution, stack, metrics (before/after + period), testimonial, images. | Javi | Before M5 |
| **T-5** | ✅ **Founder assets** (2026-12-02). Two portrait photos processed and live on the About page; bio, education, certifications and career timeline in EN/DE/ES from the CV; LinkedIn, GitHub and portfolio as `sameAs`. Original scope: professional portrait photos, short + long bio (3 locales), credentials, LinkedIn/GitHub/other `sameAs` profiles. ⏳ **Pending:** reuse the photo and credentials in the Home founder block (§7.1 item 6) and as the blog author byline (§7.4). | Javi + Claude | Before M2 |
| **T-6** | **Email setup.** ✅ Resend domain `gf-snowball-effect.ch` (eu-west-1) verified on 2026-11-30 for sending and receiving: DKIM, SPF on `send`, `rsend` return path, DMARC `p=none`, and apex MX `receive-euw1.forge.rmta.net` in Vercel DNS. ✅ `LEAD_FROM_EMAIL` = `GF Snowball Effect <hello@gf-snowball-effect.ch>` and `LEAD_TO_EMAIL` = `hello@gf-snowball-effect.ch`, set in Vercel (Production + Preview); prospect auto-replies and lead briefs verified in production. Mail to `hello@` lands in the Resend receiving inbox and `/api/inbound/` (Resend `email.received` webhook) forwards it to `FORWARD_TO_EMAIL`, with the sender as reply-to. ✅ Domain-scoped SMTP key for sending as `hello@` from a mail client (in local `.env`). ⏳ **Pending:** (1) tighten DMARC to `quarantine` after a few weeks of clean reports. | Javi + Claude | M3 |
| **T-7** | **Calendly.** Create event type ("Discovery call", 30 min), connect calendar, share public link. | Javi | M3 |
