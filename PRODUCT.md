# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **SME owner** (5–50 employees, DACH first: CH/DE/AT, also Spanish speakers). Outdated site, no SEO. Wants to get found and win clients online. Arrives from Google or an AI assistant answer.
- **Marketing manager** looking for an external SEO/GEO/ads partner with measurable results.
- **Founder / startup** needing an MVP or web app fast; judges technical credibility, speed and price.
- **Operations lead** wanting AI workflows and automation; cares about concrete use cases, ROI and data privacy.

## Product Purpose

Website of GF Snowball Effect, a one-person Swiss digital studio in Uster (Zurich): web and app development, SEO, GEO (visibility in AI answers), digital marketing and AI automation. The site must generate qualified leads through the project wizard, and be itself the proof of the craft: fast, well-ranked, cited by AI assistants. A visitor should think "if their own site looks and ranks like this, they can do it for me".

## Positioning

Engineering and marketing under one roof: the person who builds the product also makes it rank, get cited and automate work. Brand idea "the snowball effect": small consistent moves compound into growth.

## Operating Context

Visitors evaluate on phone and desktop, often comparing agencies and offers. They read services with indicative starting prices (CHF, excl. VAT), case studies, articles and the FAQ, then start the project wizard (lead → email via Resend) or contact by email/phone.

## Capabilities and Constraints

- Astro static site on Vercel, Preact islands, Tailwind v4, Three.js sphere, GSAP; MDX blog. One serverless endpoint for leads, one for inbound mail.
- Three locales (en, de, es) with localized slugs; x-default en; German uses informal "du".
- All text server-rendered HTML (SEO/GEO); JSON-LD on every page type; `llms.txt`.
- Performance budgets: initial JS ≤ 80 KB gz (3D chunk ≤ 250 KB gz, after LCP); home ≤ 1.2 MB first load on mobile; Lighthouse mobile ≥ 95/100/95/100; LCP < 2.0 s, CLS < 0.05.
- Every PR: Playwright E2E + axe must pass; visual review at phone, small-phone, tablet, desktop over the whole scroll (`npm run shots`).

## Brand Commitments

- Name "GF Snowball Effect" and the node-sphere logo stay as they are (vector kit in repo).
- The 3D snowball node sphere stays (it may be restyled).
- Agency "we" voice with a visible founder. Tone: confident, precise, no buzzwords, short sentences, numbers over adjectives.
- Decided 2026-12-06: the rest of the current look (dark navy everywhere, cyan gradient headlines, Inter/Sora, glassy cards) is to be replaced because it reads as AI-made. Dark background and blue/cyan accents are not binding.
- Standing preference (2026-12-06): the clean, light agency standard executed at full craft, sitting alongside Linear/Vercel, Swiss studio sites (Liip, Unic, Hinderling Volkart) and Stripe. Their craft level is the bar.

## Evidence on Hand

- Founder photos: `src/assets/about/founder-hero.jpg`, `founder-portrait.jpg`. Founder facts follow the CV; company founded July 2026.
- Real project screenshots: `src/assets/work/` (GEOMASTER, Javi OS, Ride Flumserberg).
- Legal facts: sole proprietorship, Josefstrasse 4, 8610 Uster (`src/i18n/legal.ts`).
- Indicative prices: `src/i18n/services.ts`.
- No client testimonials, ratings, logos wall or press yet: never fabricate them.
- Imagery allowed: real photos above plus generated illustrations in one consistent style (decided 2026-12-06). No stock photography.

## Product Principles

1. The site is the proof: every page must be fast, accessible and well-structured enough to be cited.
2. Verifiable over impressive: only claims that can be checked.
3. One person, visibly: the founder is the trust anchor, not a faceless "agency".
4. Small moves compound: show progression and cause → effect rather than hype.

## Accessibility & Inclusion

WCAG 2.2 AA: verified contrast, visible focus, full keyboard wizard, `aria-live` on step changes, decorative canvas with text alternative, `prefers-reduced-motion` honored (no smooth scroll, no pinning, static sphere).
