# Contributing

## Branches

- `main` is always deployable — every push goes to production.
- Work on short-lived branches: `feat/hero-sphere`, `fix/hreflang-blog`, `docs/pricing`.
- Open a pull request: CI type-checks, builds, runs the **E2E suite** (`npm test` locally), lints the commits and the PR title, and posts a **Vercel preview URL** as a comment.
- Changing layout, motion or copy length? Run `npm run build && npm run shots` and look at the phone, tablet and desktop screenshots in `test-results/shots/` before opening the PR.
- With auto-merge on, the PR is squash-merged as soon as every required check is green. The PR title becomes the commit on `main`, so it must follow Conventional Commits.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org). A `commit-msg` hook (husky + commitlint) checks every commit locally, and CI checks them again on pull requests.

```
<type>(<optional scope>): <short summary in imperative mood>

<optional body: what and why>
```

| Type | Use for |
|---|---|
| `feat` | A new feature or page |
| `fix` | A bug fix |
| `docs` | Documentation only (README, PRD) |
| `style` | Formatting with no logic change |
| `refactor` | A code change that is neither a feature nor a fix |
| `perf` | Performance improvements |
| `test` | Adding or fixing tests |
| `ci` | GitHub Actions / deployment pipeline |
| `chore` | Tooling, dependencies, housekeeping |

Suggested scopes: `i18n`, `seo`, `geo`, `design`, `hero`, `3d`, `motion`, `wizard`, `api`, `blog`, `content`, `legal`, `ci`, `deps`, `prd`, `e2e`, `a11y`.

**Good:** `feat(wizard): add budget step with CHF ranges`
**Bad:** `changes`, `fix stuff`, `WIP`

## Translations

Every user-facing change must cover **EN, DE and ES**. German uses the informal *du* and Swiss spelling (`ss`, never `ß`).
