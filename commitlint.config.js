/**
 * Conventional Commits — https://www.conventionalcommits.org
 * Examples:
 *   feat(i18n): add localized slugs for service pages
 *   fix(seo): correct hreflang on blog posts
 *   docs: update PRD with pricing decision
 */
export default {
  extends: ['@commitlint/config-conventional'],
  // Dependabot writes "ci: Bump x from 1 to 2" (sentence case) and its titles cannot be configured.
  ignores: [(message) => /^(ci|chore\(deps\)): Bump /.test(message)],
  rules: {
    'scope-enum': [
      1,
      'always',
      ['i18n', 'seo', 'geo', 'design', 'hero', '3d', 'motion', 'wizard', 'api', 'blog', 'content', 'legal', 'ci', 'deps', 'prd', 'e2e', 'a11y'],
    ],
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};
