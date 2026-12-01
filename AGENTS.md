## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Visual review before design changes

Tests that pass are not proof that a page looks right. Any change to layout, motion,
the hero/story, or copy length (translations included) must be looked at before the PR:

1. `npm run build && npm run shots` (add paths to cover the pages you touched).
2. Open the screenshots in `test-results/shots/` for **phone, small-phone, tablet and
   desktop** and check every frame, not just the top of the page: nothing covers text,
   nothing is cut off, no horizontal scroll, text stays readable over the 3D layer.
3. Anything decorative that floats over content (sticky/fixed layers, the sphere cards)
   needs an E2E check across the **whole scroll**, not a single position. See
   `expectNoCardOverText` in `e2e/story.spec.ts`.
