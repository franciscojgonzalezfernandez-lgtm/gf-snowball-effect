<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-white.svg">
  <img src="public/brand/logo-on-light.svg" alt="GF Snowball Effect" width="340">
</picture>

### Small moves. Compounding growth.

The production website of **GF Snowball Effect**, a Swiss digital agency for web development, SEO, GEO (visibility in AI answers), digital marketing and AI automation. Designed, built and run end to end by one engineer with Claude Code.

[![CI/CD](https://github.com/franciscojgonzalezfernandez-lgtm/gf-snowball-effect/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/franciscojgonzalezfernandez-lgtm/gf-snowball-effect/actions/workflows/ci-cd.yml)
[![Astro 7](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000?logo=threedotjs)](https://threejs.org)
[![Preact](https://img.shields.io/badge/Preact-islands-673AB8?logo=preact&logoColor=white)](https://preactjs.com)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Resend](https://img.shields.io/badge/Resend-email-000?logo=resend)](https://resend.com)
[![Playwright](https://img.shields.io/badge/Playwright-580%20E2E%20tests-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev)
[![Vercel](https://img.shields.io/badge/Vercel-hosting-000?logo=vercel)](https://vercel.com)
[![Built with Claude Code](https://img.shields.io/badge/Built%20with-Claude%20Code-D97757?logo=claude&logoColor=white)](https://docs.anthropic.com/en/docs/claude-code)

**[Live site →](https://gf-snowball-effect.ch)** · **[PRD](docs/PRD.md)** · **[Architecture](#architecture)** · **[Contributing](CONTRIBUTING.md)**

**Jump to:** [3D story](#a-3d-story-that-sells-the-services) · [Services & work](#transparent-services-and-real-case-studies) · [About](#a-founder-led-about-page) · [Blog](#an-insights-blog-with-comments) · [Wizard](#a-project-wizard-instead-of-a-contact-form) · [SEO & GEO](#seo-and-geo-engineering) · [Quality](#quality-gates) · [AI-first workflow](#ai-first-development)

<br>

<img src="docs/screenshots/hero.jpg" alt="GF Snowball Effect home page: headline 'Small moves. Compounding growth.' next to the founder's portrait" width="100%">

</div>

---

## At a glance

| **3** languages<br><sub>EN · DE · ES, translated URLs</sub> | **10** page types<br><sub>× 3 languages, all static</sub> | **27** articles<br><sub>9 per language, MDX</sub> | **580** E2E tests<br><sub>desktop + mobile, on every PR</sub> |
|:---:|:---:|:---:|:---:|
| **6** services<br><sub>each with a "from CHF" price</sub> | **4** case studies<br><sub>live products with real numbers</sub> | **2** serverless endpoints<br><sub>lead intake, inbound mail</sub> | **0** cookies<br><sub>so no cookie banner</sub> |

## Why this project

This is the shop window of my own agency, and also proof of what it sells. A visitor should be able to see, in one site, the three things I do for clients:

1. **Build** fast, accessible websites and web apps.
2. **Get them found** in Google and in AI answers (ChatGPT, Perplexity, Google AI Overviews).
3. **Automate** the routine work around them, from lead intake to email.

Every decision is documented in the [PRD](docs/PRD.md) and its decisions log, and every change went through a pull request with tests and a preview deploy.

---

## A 3D story that sells the services

The home page opens with a WebGL "snowball": the logo's node sphere, built in Three.js and driven by GSAP ScrollTrigger. As you scroll, the story walks through each service and a card emerges inside the sphere to show what it means in practice. The story respects `prefers-reduced-motion`, and an E2E sweep checks at phone, tablet and desktop sizes that no card ever covers the text.

| Rank on Google | Get cited by AI |
|---|---|
| ![Scroll story step "Rank": a mock Google result with your business at number one, inside the 3D sphere](docs/screenshots/story-rank.jpg) | ![Scroll story step "Get cited by AI": a mock AI assistant answer naming your business, inside the 3D sphere](docs/screenshots/story-geo.jpg) |

## Transparent services and real case studies

Six service pages, each with an indicative **"from CHF"** starting price, so prospects can qualify themselves and AI assistants can answer "how much does it cost?". Four case studies come from products I run in production, each with a live / beta / in development badge.

| Services with starting prices | Case studies |
|---|---|
| ![Services overview: six cards with icons and starting prices in CHF](docs/screenshots/services.jpg) | ![Work overview: Ride Flumserberg and GEOMASTER case study cards with browser-framed screenshots](docs/screenshots/work.jpg) |

## A founder-led About page

The founder is the E-E-A-T anchor for search engines and LLMs: relit portrait photos, education, certifications, a career timeline and profile links, all marked up as a `Person` linked to the organization. The stack shows real brand logos, with colours checked for contrast by a test.

| Founder, education and certifications | Stack with brand logos |
|---|---|
| ![About page founder section: portrait, bio, education cards and certifications](docs/screenshots/about-founder.jpg) | ![About page stack section: four groups of tools with coloured brand logos](docs/screenshots/about-stack.jpg) |

## An insights blog with comments

Nine articles per language with custom covers, a table of contents, interactive figures, `BlogPosting` markup and RSS. Readers can sign in with an email link to comment, reply and like; Google, LinkedIn and GitHub sign-in are wired and switch on in Supabase. Authors can delete their own comments and admins can delete any. Row-level security in Postgres enforces this, and SQL tests check it.

| Article | Discussion |
|---|---|
| ![Blog article on Core Web Vitals with an illustrated gauge cover](docs/screenshots/article.jpg) | ![Comment thread under an article with an email sign-in form and a liked comment](docs/screenshots/comments.jpg) |

## A project wizard instead of a contact form

A seven-step Preact wizard asks the questions a first call would ask, with follow-ups per service. The `/api/lead` endpoint validates the brief, scores it, rate-limits by IP and emails a structured summary to the agency through Resend, plus a localized auto-reply to the prospect. Progress survives a page reload.

| Step 1: what do you need? | Step 2: follow-up questions per service |
|---|---|
| ![Wizard step 1: six service checkboxes and a progress bar](docs/screenshots/wizard.jpg) | ![Wizard step 2: follow-up questions for web development, pages and features](docs/screenshots/wizard-step2.jpg) |

## Mobile first, in three languages

Every page exists in English, German (informal *du*, Swiss spelling) and Spanish, with translated slugs (`/de/leistungen/`, `/es/servicios/`) and hreflang between them. The root URL sends visitors to their browser language.

<p align="center">
  <img src="docs/screenshots/m-home.jpg" alt="Home page on a phone in English" width="240">
  &nbsp;
  <img src="docs/screenshots/m-home-de.jpg" alt="Home page on a phone in German" width="240">
  &nbsp;
  <img src="docs/screenshots/m-home-es.jpg" alt="Home page on a phone in Spanish" width="240">
</p>

---

## Architecture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/architecture-dark.svg">
  <img alt="Architecture: the browser loads static Astro pages from the Vercel CDN; islands post leads to Vercel Functions, which send email through Resend and receive its inbound webhook; comments go straight to Supabase under row-level security; GitHub Actions runs checks, previews, auto-merge, production deploy and IndexNow" src="docs/diagrams/architecture-light.svg" width="100%">
</picture>

- **Static first.** Astro renders every page to HTML at build time. JavaScript ships only for the 3D hero, the wizard and comments, as islands.
- **Two endpoints, no backend to babysit.** `/api/lead` turns a wizard submission into an email, and `/api/inbound` verifies Resend's signed webhook and forwards mail sent to `hello@` to a personal inbox, keeping the sender as reply-to.
- **One small database.** Supabase (EU, Frankfurt) holds only blog comments. The browser talks to it directly with a public key, and Postgres row-level security decides who may write.
- **One path to production.** GitHub Actions type-checks, builds, runs the E2E suite and posts a preview URL on every PR. Green PRs squash-merge themselves, `main` deploys to production, and IndexNow is pinged with the pages that changed.

## SEO and GEO engineering

- **Structured data everywhere:** `ProfessionalService` (logo, address, founding date), `Person`, `Service` with `Offer` prices, `CreativeWork` case studies, `BlogPosting`, `FAQPage`, `ContactPage`, `AboutPage` and `BreadcrumbList`, all linked by `@id`.
- **International SEO:** hreflang plus x-default, localized slugs, per-language sitemaps and RSS.
- **AI visibility:** answer-first copy that assistants can quote, a FAQ page, an `llms.txt` site map, and AI crawlers allowed.
- **Fresh indexing:** a generated share image per page and language, and IndexNow pings after each production deploy.
- **Copy rules as tests:** no em/en dashes in page copy, and the same content structure in every language.

## Quality gates

| Gate | How |
|---|---|
| **E2E** | 580 Playwright tests in 18 specs, run against the production build in desktop and mobile Chromium |
| **Accessibility** | WCAG 2.2 AA checked with axe in all three languages, keyboard navigation of the menu, visible focus |
| **Visual review** | `npm run shots` captures every page at phone, small-phone, tablet and desktop sizes before any layout PR |
| **Overlays** | The 3D story cards are checked over the **whole scroll**, never covering text |
| **Security** | Svix signature checks on the inbound webhook, header-injection tests, rate-limited lead endpoint, RLS tests in SQL |
| **Performance budget** | Initial JS ≤ 80 KB gz excluding 3D; 3D chunk ≤ 250 KB gz, loaded after LCP; home ≤ 1.2 MB on mobile |
| **Commits** | Conventional Commits enforced locally (husky + commitlint) and in CI, including the PR title |

## AI-first development

This site is built with **Claude Code** as a pair engineer, with the same discipline as a team project:

1. **Spec first.** [`docs/PRD.md`](docs/PRD.md) holds the goals, sitemap, requirements, milestones, a dated decisions log and the open tasks. Work starts from a PRD item.
2. **Context files.** [`AGENTS.md`](AGENTS.md) and [`CONTRIBUTING.md`](CONTRIBUTING.md) give the agent the dev-server rules, the visual-review rule, the commit convention and the translation rules.
3. **One task, one branch, one PR.** Each change runs in its own git worktree and lands as a small PR with a Conventional Commit title.
4. **Tests ship with the change.** Every user-facing change adds or updates E2E specs, and layout changes are checked in screenshots at four sizes.
5. **Human in the loop where it matters.** Facts about the founder come from his CV, and prices, legal texts and claims are approved by him. Agents handle what can be verified automatically.

---

## Tech stack

| Layer | Tech | Why |
|---|---|---|
| Framework | **Astro 7** (static output + on-demand API routes) | HTML by default, islands only where needed |
| Interactivity | **Preact** islands | React API at a fraction of the bytes |
| Styling | **Tailwind CSS v4** with brand tokens | Light studio theme plus a dark scope for the 3D band |
| 3D and motion | **Three.js** + **GSAP** ScrollTrigger | Scroll-driven WebGL story, reduced-motion aware |
| Content | **MDX** content collections + typed TS copy | Articles in MDX; page copy type-checked across 3 languages |
| Email | **Resend** (send + receive) | Lead briefs, auto-replies, inbound forwarding |
| Database and auth | **Supabase** Postgres + Auth (EU) | Comments only, secured with row-level security |
| Logos | **simple-icons** (CC0) | Brand marks inlined at build time |
| Testing | **Playwright** + **axe-core** | E2E, accessibility and visual review |
| Hosting and CI | **Vercel** + **GitHub Actions** | Preview per PR, auto-merge, single path to production |

## Status

| Milestone | Scope | Status |
|---|---|---|
| **M0** | Repo, Astro + Tailwind, i18n routing, CI/CD | ✅ Done |
| **M1** | Design system, 3D snowball hero and scroll story; light studio redesign | ✅ Done |
| **M2** | Home, services, about, contact, FAQ, legal | ✅ Done |
| **M3** | Project wizard, lead scoring, Resend email, inbound mail | ✅ Done |
| **M4** | German localization, structured data, sitemaps, `llms.txt`, OG images, IndexNow | ✅ Done |
| **M5** | Insights blog with comments, 4 case studies | ✅ Done |
| **M6** | QA and launch: Lighthouse/CWV pass, cross-browser check, Search Console | 🚧 In progress |

Open tasks live in the [PRD](docs/PRD.md#16-pending-tasks): Calendly booking after the wizard, client metrics for case studies, and a stricter DMARC policy.

---

<details>
<summary><b>🚀 Run it locally</b></summary>

<br>

Requires **Node.js 24** (see `.nvmrc`).

```bash
git clone https://github.com/franciscojgonzalezfernandez-lgtm/gf-snowball-effect.git
cd gf-snowball-effect
npm install
npm run dev          # http://localhost:4321
```

Without env vars the site still runs: the wizard logs leads to the console instead of emailing them, and the comments section says it is unavailable.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run check` | Type-check Astro and TypeScript |
| `npm run build` | Production build (`.vercel/output`) |
| `npm test` | Build, then the full E2E suite |
| `npm run e2e` | E2E suite against an existing build |
| `npm run shots` | Screenshots at four sizes into `test-results/shots/` |
| `npm run og` · `covers` · `brand` | Regenerate share images, blog covers, logo and favicons |
| `npm run db -- migrate` | Apply Supabase migrations (`-- test` runs the RLS tests) |

</details>

<details>
<summary><b>🔐 Environment variables</b></summary>

<br>

Set in Vercel for Production and Preview; `vercel env pull` writes them locally. See `.env.example`.

| Variable | Used by | Value |
|---|---|---|
| `RESEND_API_KEY` | Wizard, inbound | Resend API key with sending access |
| `LEAD_TO_EMAIL` | Wizard | Inbox for lead briefs |
| `LEAD_FROM_EMAIL` | Wizard | Sender on a Resend-verified domain |
| `RESEND_WEBHOOK_SECRET` | Inbound | Signing secret of the `email.received` webhook |
| `FORWARD_TO_EMAIL` | Inbound | Personal inbox for forwarded mail |
| `PUBLIC_SUPABASE_URL` | Comments | Supabase project URL (public by design) |
| `PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Comments | Publishable key (public; RLS protects the data) |
| `POSTGRES_URL_NON_POOLING` | `npm run db` | Direct Postgres URL, migrations only |

CI also needs the repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`.

</details>

<details>
<summary><b>🗂️ Project structure</b></summary>

<br>

```text
src/
├─ pages/
│  ├─ [locale]/[...slug].astro # every localized page (routes.ts decides which)
│  ├─ [locale]/blog/           # blog posts + RSS
│  ├─ api/lead.ts              # wizard → score → Resend
│  ├─ api/inbound.ts           # hello@ webhook → personal inbox
│  └─ llms.txt.ts              # site map for AI assistants
├─ i18n/                       # all copy, one typed file per area, EN/DE/ES
├─ components/                 # page sections by area
├─ islands/                    # Preact: Wizard.tsx, Comments.tsx
├─ scripts/snowball/           # Three.js sphere + scroll story
├─ content/blog/{en,de,es}/    # MDX articles
├─ lib/                        # lead scoring/email, JSON-LD builders, stack icons
├─ layouts/BaseLayout.astro    # meta, hreflang, Organization JSON-LD
└─ site.ts                     # entity data (name, address, founding date)
supabase/                      # comments migrations + RLS tests
scripts/                       # shots, OG images, covers, brand kit, IndexNow, db
e2e/                           # 18 Playwright specs
docs/                          # PRD, domain study, README screenshots and diagrams
```

</details>

---

## License

© Gonzalez Fernandez Snowball Effect. All rights reserved.
The source code is public for transparency and as a portfolio reference. The brand, logo, design and content may not be reused without permission.

## Author

**Javi (Francisco Javier) González Fernández**, founder of GF Snowball Effect, Zurich. Full-stack engineer since 2017; seven years at Telefónica, the last three as tech lead, Scrum Master and architect. Bachelor's in Computer Engineering and an MBA in Digital Marketing.

- 🌍 [javier-gonzalez-portfolio.com](https://javier-gonzalez-portfolio.com)
- 💼 [LinkedIn](https://www.linkedin.com/in/fjgonzalezfernandez/)
- 🐙 [GitHub](https://github.com/franciscojgonzalezfernandez-lgtm)
- ✉️ [hello@gf-snowball-effect.ch](mailto:hello@gf-snowball-effect.ch)

<sub>Screenshots are taken from the live site, apart from the stack section, which was taken from the build of #46 (the fix for invisible logos).</sub>
