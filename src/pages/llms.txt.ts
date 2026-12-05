import type { APIRoute } from 'astro';
import { locales } from '../i18n/config';
import { pathFor } from '../i18n/routes';
import { servicePath, services, serviceIds } from '../i18n/services';
import { projectIds, projectMeta, projectPath, projects } from '../i18n/work';
import { ui } from '../i18n/ui';
import { getAllPosts, postLocale, postPath } from '../lib/insights';
import { site } from '../site';
import { faq } from '../i18n/faq';

/**
 * /llms.txt (llmstxt.org proposal): a plain map of the site for AI assistants. Cheap to keep,
 * not a ranking lever; the real GEO work is crawlable, answer-first pages with sources.
 */
const abs = (path: string) => new URL(path, site.url).href;

export const GET: APIRoute = async () => {
  const posts = await getAllPosts();
  const en = ui.en;
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.name} is a digital agency in ${site.legal.locality}, Switzerland, founded by ${site.founder}. It builds websites and web apps, gets them found in Google and in AI answers (SEO and GEO), runs digital marketing and automates routine work with AI, for SMEs in Switzerland, Germany, Austria and Spain. Content is available in English, German and Spanish. Prices in CHF.`,
    '',
    `Contact: ${site.email}`,
    '',
    '## Services',
    ...serviceIds.map((id) => `- [${services.en[id].name}](${abs(servicePath(id, 'en'))}): ${services.en[id].description}`),
    '',
    '## Case studies',
    ...projectIds.map((id) => `- [${projectMeta[id].name}](${abs(projectPath(id, 'en'))}): ${projects.en[id].tagline}`),
    '',
    ...locales.flatMap((l) => [
      `## Insights (${l.toUpperCase()})`,
      ...posts.filter((p) => postLocale(p) === l).map((p) => `- [${p.data.title}](${abs(postPath(p))}): ${p.data.description}`),
      '',
    ]),
    '## FAQ',
    ...locales.map((l) => `- [${ui[l].pages.faq.title}](${abs(pathFor('faq', l))}): ${ui[l].pages.faq.description}`),
    '',
    ...faq.en.sections.flatMap((s) => s.items.map((i) => `- [${i.q}](${abs(pathFor('faq', 'en'))}#${i.id})`)),
    '',
    '## Company',
    `- [${en.nav.about}](${abs(pathFor('about', 'en'))})`,
    `- [${en.pages.start.title}](${abs(pathFor('start', 'en'))})`,
    `- [${en.footer.imprint}](${abs(pathFor('imprint', 'en'))})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
