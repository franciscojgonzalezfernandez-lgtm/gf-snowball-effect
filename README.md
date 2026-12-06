<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-white.svg">
  <img src="public/brand/logo-on-light.svg" alt="GF Snowball Effect" width="320">
</picture>

**Small moves. Compounding growth.**

The website of **GF Snowball Effect**, a Swiss digital agency for web and app development, SEO, GEO (visibility in AI answers), digital marketing and AI automation. Founded in Zurich in July 2026 by Javi González Fernández.

[![CI/CD](https://github.com/franciscojgonzalezfernandez-lgtm/gf-snowball-effect/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/franciscojgonzalezfernandez-lgtm/gf-snowball-effect/actions/workflows/ci-cd.yml)
![Astro](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/deployed%20on-Vercel-000?logo=vercel)
[![Conventional Commits](https://img.shields.io/badge/commits-conventional-FE5196?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org)

🌐 [gf-snowball-effect.ch](https://gf-snowball-effect.ch) · 🇬🇧 English · 🇩🇪 Deutsch · 🇪🇸 Español

</div>

---

## ✨ What this is

The site is the agency's shop window, and also a working demo of what the agency sells: fast pages, found in Google and in AI answers, with the routine work automated.

- 🧊 **3D snowball hero.** A WebGL sphere built from the logo's network of nodes grows as you scroll through the story, and each service appears as a card inside it. The rest of the site is a light "studio" design with the dark navy world kept for the 3D band.
- ⚡ **Fast by default.** Static HTML everywhere; JavaScript loads only for the hero, the project wizard and blog comments. Targets: Lighthouse 95+ and good Core Web Vitals.
- 🔎 **SEO and GEO built in.** JSON-LD on every page, hreflang, sitemaps, generated share images, `llms.txt`, IndexNow pings on every deploy, and answer-first copy that AI assistants can quote.
- 🌍 **Three languages.** English, German (informal *du*, Swiss spelling) and Spanish, each with translated URLs (`/de/leistungen/`, `/es/servicios/`, …).
- 🧭 **Project wizard.** A step-by-step form qualifies the lead, scores it and emails a structured brief to the agency plus a localized auto-reply to the prospect.

## 🗺️ What's on the site

Every page exists in all three languages.

| Page | EN path | What it does |
|---|---|---|
| Home | `/en/` | 3D snowball hero and scroll story, services grid, latest articles |
| Services | `/en/services/` + 6 detail pages | Web and apps, SEO, GEO, digital marketing, AI automation, IT consulting. Each shows a transparent **"from CHF"** starting price |
| Work | `/en/work/` + 4 case studies | Ride Flumserberg, GEOMASTER, Sijôu, JaviOS, with a live / beta / in development status badge |
| About | `/en/about/` | Agency story, founder bio with relit photos, education, certifications, career timeline, stack with brand logos, markets |
| Insights (blog) | `/en/blog/` | 9 articles per language, with covers, table of contents, interactive figures, RSS and comments |
| FAQ | `/en/faq/` | How-to and trust answers, marked up as `FAQPage` |
| Start a project | `/en/start-project/` | The project wizard (the site's contact form) |
| Contact | `/en/contact/` | Email and phone cards, languages, location, markets |
| Legal | `/en/legal/imprint/`, `/en/legal/privacy/` | Imprint and revDSG/GDPR privacy policy (no cookies, so no cookie banner) |

`/` sends visitors to the language that matches their browser. A localized 404 page catches the rest.

### Under the hood

| Feature | How it works |
|---|---|
| **Lead flow** | The wizard posts to `/api/lead/`. The endpoint validates the brief, scores it, rate-limits by IP, and emails it through Resend. |
| **Inbound mail** | Mail to `hello@gf-snowball-effect.ch` arrives in Resend. A signed webhook calls `/api/inbound/`, which forwards it to a personal inbox with the sender as reply-to. |
| **Blog comments** | Readers sign in with Google, LinkedIn, GitHub or an email link, then comment, reply and like. Authors can delete their own comments and admins can delete any. Comments are stored in Supabase (EU, Frankfurt), and row-level security in `supabase/migrations` decides who may write. |
| **Structured data** | `ProfessionalService` organization (logo, address, `foundingDate`), `Person` founder, `Service`, `CreativeWork` case studies, `BlogPosting`, `FAQPage`, `ContactPage`, `AboutPage`, `BreadcrumbList`. All of them reference each other by `@id`. |
| **Share images** | `npm run og` renders one Open Graph image per page and language into `public/og/`. |
| **Brand kit** | `npm run brand` rebuilds the vector logo, icon variants and favicon set in `public/brand/` from the traced logo nodes. |

## 🧱 Tech stack

| Layer | Tools |
|---|---|
| Framework | [Astro 7](https://astro.build): static pages plus on-demand API routes |
| Interactive islands | Preact (project wizard, comments) |
| Styling | Tailwind CSS v4 with brand tokens (`src/styles/global.css`) |
| 3D and motion | Three.js, GSAP + ScrollTrigger |
| Content | MDX content collections for the blog; typed TypeScript copy files for pages |
| Email | [Resend](https://resend.com) (sending and receiving) |
| Database | [Supabase](https://supabase.com) Postgres + Auth, for blog comments only |
| Logos | [simple-icons](https://simpleicons.org) (CC0), inlined at build time |
| Hosting | Vercel, deployed only through GitHub Actions |
| Testing | Playwright + axe-core |

## 🚀 Getting started

Requires **Node.js 24** (see `.nvmrc`).

```bash
git clone https://github.com/franciscojgonzalezfernandez-lgtm/gf-snowball-effect.git
cd gf-snowball-effect
npm install
npm run dev
```

Open <http://localhost:4321>. Without the env vars below, the site still runs: the wizard logs leads to the console instead of emailing them, and the comments section says it is unavailable.

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run check` | Type-check Astro and TypeScript |
| `npm run build` | Production build (output in `.vercel/output`) |
| `npm test` | Build, then run the full E2E suite |
| `npm run e2e` | Run the E2E suite against an existing build |
| `npm run shots` | Screenshot pages at phone, small-phone, tablet and desktop sizes into `test-results/shots/` |
| `npm run og` | Regenerate the Open Graph share images |
| `npm run covers` | Regenerate the blog cover images |
| `npm run brand` | Regenerate the logo, icons and favicons |
| `npm run db -- migrate` | Apply new Supabase migrations (`npm run db -- test` runs the RLS tests) |

## 🧪 Testing

End-to-end tests run with [Playwright](https://playwright.dev) against the **production build**, in desktop and mobile Chromium. There is one spec per area in `e2e/`:

- **i18n and SEO:** every page in every language returns 200 with the right `lang`, canonical URL, hreflang, Open Graph tags and JSON-LD. Also covered: the language switcher, language negotiation, the 404 page, `robots.txt`, the sitemap and the IndexNow key.
- **Hero and story:** the 3D snowball starts without console errors. Each service card hands over to the next without ever covering text, checked across the **whole scroll** at phone, tablet and desktop sizes. Reduced motion is respected.
- **Pages:** services and prices, case studies, About (founder facts, photos, schema), contact, FAQ, legal, insights (filters, RSS, figures), brand assets.
- **Wizard and APIs:** every wizard step and branch, the lead email payload, inbound webhook signature checks.
- **Comments:** sign-in states, posting, replies, likes and deletes. Row-level security is tested separately in SQL (`supabase/tests`).
- **Accessibility:** WCAG 2.2 AA with [axe](https://github.com/dequelabs/axe-core) in all three languages, plus keyboard navigation of the menu.

Passing tests are not proof that a page looks right. Before a PR that changes layout, motion or copy length, run `npm run build && npm run shots` and look at every frame (see [AGENTS.md](AGENTS.md)).

## 🗂️ Project structure

```text
src/
├─ pages/
│  ├─ index.astro             # / → language redirect
│  ├─ [locale]/[...slug].astro# every localized page (routes.ts decides which)
│  ├─ [locale]/blog/          # blog posts + RSS
│  ├─ api/lead.ts             # project wizard → Resend
│  ├─ api/inbound.ts          # hello@ webhook → personal inbox
│  └─ llms.txt.ts             # site map for AI assistants
├─ i18n/                      # all copy, one file per area (about.ts, services.ts, work.ts, …)
│  ├─ config.ts               # locales + Accept-Language negotiation
│  └─ routes.ts               # localized slugs (add a key → page in all 3 languages)
├─ components/                # page sections by area (about/, services/, work/, insights/, …)
├─ islands/                   # Preact: Wizard.tsx, Comments.tsx
├─ scripts/snowball/          # Three.js sphere + scroll story
├─ content/blog/{en,de,es}/   # MDX articles
├─ lib/                       # lead scoring + email, SEO/JSON-LD builders, stack icons
├─ layouts/BaseLayout.astro   # meta tags, hreflang, Organization JSON-LD, header/footer
├─ styles/global.css          # Tailwind + brand tokens (light studio + dark 3D scope)
└─ site.ts                    # brand/entity data (name, address, founding date)
supabase/                     # comments schema migrations + RLS tests
scripts/                      # shots, OG images, covers, brand kit, IndexNow, db runner
e2e/                          # Playwright specs
docs/
├─ PRD.md                     # product requirements, decisions log, open tasks
└─ domain-study.md            # why gf-snowball-effect.ch
```

## 🔄 CI/CD

All deployments go through [GitHub Actions](.github/workflows/ci-cd.yml):

| Event | What happens |
|---|---|
| Pull request | Type-check, build, E2E tests, commit and PR-title checks, deploy a **Vercel preview**, and post the preview URL as a PR comment |
| All checks green | The PR **auto-merges** (squash) into `main` |
| Push to `main` | Type-check, build, E2E tests, deploy to **production**, then ping **IndexNow** with the pages that changed |

`main` is protected: a PR merges only after every required check passes. Dependabot PRs merge themselves the same way. Vercel's own Git auto-deploy is off (`vercel.json`), so the pipeline is the only path to production.

Required repository secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.

## 🔐 Environment variables

Set them in Vercel for Production and Preview. Locally, `vercel env pull` writes them to `.env`. See `.env.example`. Changes apply from the next deployment.

| Variable | Used by | Value |
|---|---|---|
| `RESEND_API_KEY` | Wizard, inbound | Resend API key with sending access |
| `LEAD_TO_EMAIL` | Wizard | Inbox for lead briefs (`hello@gf-snowball-effect.ch`) |
| `LEAD_FROM_EMAIL` | Wizard | `GF Snowball Effect <hello@gf-snowball-effect.ch>` (must be on a Resend-verified domain; `onboarding@resend.dev` only delivers to your own address) |
| `RESEND_WEBHOOK_SECRET` | Inbound | Signing secret of the Resend `email.received` webhook (`whsec_…`) |
| `FORWARD_TO_EMAIL` | Inbound | Personal inbox for forwarded mail (not on `gf-snowball-effect.ch`) |
| `PUBLIC_SUPABASE_URL` | Comments | Supabase project URL (public by design) |
| `PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Comments | Supabase publishable key (public by design; RLS protects the data) |
| `POSTGRES_URL_NON_POOLING` | `npm run db` | Direct Postgres URL, for migrations only; never shipped to the browser |

Without the Resend variables in production, wizard submissions fail with `503 not_configured`. The Resend webhook covers the whole Resend account, so mail for other domains is ignored.

## 🤝 Contributing

Commits follow [Conventional Commits](https://www.conventionalcommits.org) (`feat(i18n): …`, `fix(seo): …`), and a git hook checks them. Every user-facing change covers EN, DE and ES. Copy has no em/en dashes and no "X, not Y" taglines; tests enforce the dash rule. See [CONTRIBUTING.md](CONTRIBUTING.md).

## 🗺️ Roadmap

Full plan, decisions log and open tasks: [docs/PRD.md](docs/PRD.md).

- [x] **M0**: project setup, i18n routing, CI/CD
- [x] **M1**: design system and 3D snowball hero (light studio redesign shipped 2026-12-06)
- [x] **M2**: core pages: home, services, about, contact, FAQ, legal
- [x] **M3**: project wizard, lead scoring and email delivery, inbound mail
- [x] **M4**: German localization and SEO/GEO layer (schema, sitemaps, `llms.txt`, OG images, IndexNow)
- [x] **M5**: blog (9 articles per language, comments) and 4 case studies
- [ ] **M6**: QA and launch: Lighthouse/CWV pass, cross-browser check, Search Console 🚀

Still open: Calendly booking after the wizard (T-7), case-study metrics from clients (T-4), DMARC tightened to `quarantine`.

## 📄 License

© Gonzalez Fernandez Snowball Effect. All rights reserved.
The source code is public for transparency and as a reference. The brand, logo, design and content may not be reused without permission.
