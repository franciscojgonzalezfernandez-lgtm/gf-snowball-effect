// @ts-check
import { defineConfig } from 'astro/config';

import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import preact from '@astrojs/preact';

// https://astro.build/config
export default defineConfig({
  site: 'https://gf-snowball-effect.ch',
  trailingSlash: 'always',

  // Static by default; only routes with `prerender = false` (root language redirect, /api/lead) become Vercel Functions.
  adapter: vercel({
    webAnalytics: { enabled: true },
  }),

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
