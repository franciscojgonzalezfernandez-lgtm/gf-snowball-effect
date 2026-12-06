import {
  siAstro,
  siClaude,
  siDocker,
  siGithubactions,
  siGooglecloud,
  siGooglegemini,
  siGooglesearchconsole,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPrisma,
  siReact,
  siResend,
  siSpringboot,
  siStripe,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
  siVercel,
  type SimpleIcon,
} from 'simple-icons';

/** Brand logos (CC0 paths from simple-icons) used on the About page, keyed by slug. */
export const stackIcons: Record<string, SimpleIcon> = Object.fromEntries(
  [
    siAstro,
    siClaude,
    siDocker,
    siGithubactions,
    siGooglecloud,
    siGooglegemini,
    siGooglesearchconsole,
    siNextdotjs,
    siNodedotjs,
    siPostgresql,
    siPrisma,
    siReact,
    siResend,
    siSpringboot,
    siStripe,
    siTailwindcss,
    siThreedotjs,
    siTypescript,
    siVercel,
  ].map((i) => [i.slug, i]),
);

/** Stack cards sit on the light surface token (--color-surface). */
const SURFACE = [0xf4, 0xf6, 0xf9];
const INK = [0x0b, 0x12, 0x20];

function luminance([r, g, b]: number[]) {
  const c = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const hex = (rgb: number[]) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

/**
 * Brand colour to draw on the light surface. Logos need 3:1 against it (WCAG non-text
 * contrast): dark brands (Next.js, Vercel, Prisma) keep their colour, light ones
 * (React, Tailwind) are mixed toward ink until they reach it.
 */
export function brandColor(input: string) {
  const h = input.replace('#', '');
  let rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  for (let step = 0; step < 20 && contrast(rgb, SURFACE) < 3; step++) {
    rgb = rgb.map((v, i) => v + (INK[i] - v) * 0.1);
  }
  return hex(rgb);
}

/** Text colour for a monogram drawn on `fill`: white on dark fills, ink on light ones. */
export function monoText(fill: string) {
  const h = fill.replace('#', '');
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return contrast(rgb, [255, 255, 255]) >= contrast(rgb, INK) ? '#ffffff' : hex(INK);
}
