<div align="center">

# ❄️ GF Snowball Effect

**Small moves. Compounding growth.**

The website of **GF Snowball Effect**, a Swiss digital agency for web & app development, SEO, GEO (AI search visibility), digital marketing and AI automation.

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

The site is the agency's showcase, and also a working demo of what the agency sells:

- 🧊 **Futuristic 3D design.** A WebGL "snowball" built from a network of nodes, the brand logo in 3D, picks up more nodes as you scroll. Small steps add up to growth.
- ⚡ **Built to be fast.** The site is static HTML by default and loads JavaScript only where it's needed. The targets are a Lighthouse score of 95+ and good Core Web Vitals.
- 🔎 **SEO and GEO first.** Search-engine structured data, hreflang language tags, sitemaps, an `llms.txt` file, answer-first content, and AI crawlers welcome.
- 🌍 **Three languages.** English, German and Spanish, each with its own translated URLs (`/de/leistungen/`, `/es/servicios/`, …).
- 🧭 **Smart project wizard.** A step-by-step form qualifies leads and sends a structured brief by email. Booking a call is optional.

## 🧱 Tech stack

| Layer | Tools |
|---|---|
| Framework | [Astro](https://astro.build) (static output + on-demand endpoints) |
| UI islands | Preact |
| Styling | Tailwind CSS v4 + design tokens |
| 3D & motion | Three.js, GSAP + ScrollTrigger, Lenis *(coming in M1)* |
| Content | MDX content collections (EN / DE / ES) |
| Email | Resend *(coming in M3)* |
| Hosting | Vercel, deployed through GitHub Actions |

## 🚀 Getting started

Requires **Node.js 24** (see `.nvmrc`).

```bash
git clone https://github.com/franciscojgonzalezfernandez-lgtm/gf-snowball-effect.git
cd gf-snowball-effect
npm install
npm run dev
```

Open <http://localhost:4321>. The root redirects to the version that matches your browser language.

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run check` | Type-check Astro + TypeScript |
| `npm run build` | Production build (output in `.vercel/output`) |
| `npm test` | Build, then run the full E2E suite |
| `npm run e2e` | Run the E2E suite against an existing build |

## 🧪 Testing

End-to-end tests use [Playwright](https://playwright.dev) on the **production build**, in desktop and mobile Chromium:

- **i18n & SEO:** every page in every language returns 200 with the right `lang`, canonical URL, hreflang tags, Open Graph tags and structured data. Also covered: the language switcher, language negotiation, the localized 404 page, `robots.txt` and the sitemap.
- **Hero:** the 3D snowball starts with no console errors, the scroll story highlights the right step, each service card emerges in the sphere and hands over to the next (without covering the text), reduced motion is respected, and no page scrolls sideways.
- **Accessibility:** WCAG 2.2 AA checks with [axe](https://github.com/dequelabs/axe-core) in all 3 languages.
- **Links:** no broken internal links.

## 🗂️ Project structure

```text
src/
├─ i18n/
│  ├─ config.ts      # locales + Accept-Language negotiation
│  ├─ routes.ts      # localized slugs per page (add a key → page in all 3 languages)
│  └─ ui.ts          # UI strings (DE uses informal "du", Swiss spelling)
├─ layouts/          # BaseLayout: meta tags, hreflang, JSON-LD, header/footer
├─ pages/
│  ├─ index.astro    # / → language redirect (Vercel Function)
│  └─ [locale]/      # all localized pages, statically generated
├─ styles/           # Tailwind + brand tokens
└─ site.ts           # brand/entity data shared by SEO and structured data
docs/
├─ PRD.md            # product requirements
└─ domain-study.md   # why gf-snowball-effect.ch
```

## 🔄 CI/CD

All deployments go through [GitHub Actions](.github/workflows/ci-cd.yml):

| Event | What happens |
|---|---|
| Pull request | Type-check, build, E2E tests, commit and PR-title checks, deploy a **Vercel preview**, and post the preview URL as a PR comment |
| All checks green | The PR **auto-merges** (squash) into `main` |
| Push to `main` | Type-check, build, E2E tests, deploy to **production** |

`main` is protected: a PR merges only after every required check passes. Dependabot PRs merge themselves the same way. Vercel's own Git auto-deploy is turned off (`vercel.json`), so the pipeline is the only path to production.

Required repository secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.

### 📬 Lead emails (project wizard)

The wizard posts to `/api/lead/`, which emails the brief through [Resend](https://resend.com). **Without these Vercel env vars (Production and Preview), every submission fails with `503 not_configured`:**

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | Resend API key with sending access |
| `LEAD_TO_EMAIL` | Inbox that receives the briefs (`hello@gf-snowball-effect.ch`, read in the Resend receiving inbox) |
| `LEAD_FROM_EMAIL` | Sender on a Resend-verified domain: `GF Snowball Effect <hello@gf-snowball-effect.ch>`. The test sender `onboarding@resend.dev` only delivers to your own Resend address, so prospects get no auto-reply with it |

### 📥 Inbound mail (hello@)

Mail to `@gf-snowball-effect.ch` lands in the Resend receiving inbox. Resend calls `/api/inbound/` (webhook `email.received`, Svix-signed), which re-sends each message to a personal inbox: same subject and body, from `hello@`, with the original sender as reply-to. The webhook covers the whole Resend account, so mail for other domains is ignored.

| Variable | Value |
|---|---|
| `RESEND_WEBHOOK_SECRET` | Signing secret of the Resend webhook (`whsec_…`) |
| `FORWARD_TO_EMAIL` | Personal inbox that receives the forwards (must not be on `gf-snowball-effect.ch`) |

Env var changes apply from the next deployment. See `.env.example`.

## 🤝 Contributing

Commits follow [Conventional Commits](https://www.conventionalcommits.org) (`feat(i18n): …`, `fix(seo): …`), and a git hook checks them. See [CONTRIBUTING.md](CONTRIBUTING.md).

## 🗺️ Roadmap

- [x] **M0**: project setup, i18n routing, CI/CD
- [ ] **M1**: design system and 3D snowball hero
- [ ] **M2**: core pages (home, services, about, contact, legal)
- [ ] **M3**: project wizard and email delivery
- [ ] **M4**: German localization and SEO/GEO layer
- [ ] **M5**: blog and case studies
- [ ] **M6**: QA and launch 🚀

## 📄 License

© Gonzalez Fernandez Snowball Effect. All rights reserved.
The source code is public for transparency and as a reference. The brand, logo, design and content may not be reused without permission.
