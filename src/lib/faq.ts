import type { Locale } from '../i18n/config';
import { faq, faqSegments } from '../i18n/faq';
import { pathFor, routes, type RouteKey } from '../i18n/routes';
import { servicePath } from '../i18n/services';
import { projectIds, projectPath, type ProjectId } from '../i18n/work';
import { serviceIds, type ServiceId } from './lead/schema';
import { postLocale, postPath, type Post } from './insights';

/**
 * Resolves a `[label](kind:id)` link in a FAQ answer to a path in `locale`. Throws on unknown
 * targets so a renamed service, project or article breaks the build instead of shipping a 404.
 */
export function resolveFaqLink(kind: string, ref: string, locale: Locale, posts: Post[]): string {
  switch (kind) {
    case 'route':
      if (ref in routes) return pathFor(ref as RouteKey, locale);
      break;
    case 'service':
      if ((serviceIds as readonly string[]).includes(ref)) return servicePath(ref as ServiceId, locale);
      break;
    case 'project':
      if ((projectIds as readonly string[]).includes(ref)) return projectPath(ref as ProjectId, locale);
      break;
    case 'post': {
      const post = posts.find((p) => p.data.key === ref && postLocale(p) === locale);
      if (post) return postPath(post);
      break;
    }
  }
  throw new Error(`FAQ (${locale}): link target "${kind}:${ref}" does not exist`);
}

/** Every link target in one locale's FAQ, resolved (used by tests of the build and llms.txt). */
export function faqLinks(locale: Locale, posts: Post[]): string[] {
  return faq[locale].sections.flatMap((s) =>
    s.items.flatMap((i) =>
      faqSegments(i.a)
        .filter((seg) => seg.kind)
        .map((seg) => resolveFaqLink(seg.kind!, seg.ref!, locale, posts)),
    ),
  );
}
