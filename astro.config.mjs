// @ts-check
import { defineConfig, envField } from 'astro/config';

import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import preact from '@astrojs/preact';

// https://astro.build/config
export default defineConfig({
  site: 'https://gfsnowballeffect.ch',
  trailingSlash: 'always',

  // Static by default; only routes with `prerender = false` (root language redirect, /api/lead) become Vercel Functions.
  adapter: vercel({
    webAnalytics: { enabled: true },
  }),

  // Lead emails (Resend). Optional so builds and E2E work without them; /api/lead/ answers 503 when unset.
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      LEAD_TO_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      LEAD_FROM_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [
    mdx(),
    // Root `/` only redirects to a locale, so keep it out of the sitemap.
    sitemap({ filter: (page) => new URL(page).pathname !== '/' }),
    preact(),
  ],
});
