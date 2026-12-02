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

const INK = '#f4f8ff';
const DEEP = [0x05, 0x0f, 0x24];

function luminance([r, g, b]: number[]) {
  const c = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/**
 * Brand colour to draw on the deep navy background. Near-black brand colours
 * (Next.js, Vercel, Three.js, Prisma, Resend) fall back to ink so they stay visible.
 */
export function brandColor(hex: string) {
  const h = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const ratio = (luminance(rgb) + 0.05) / (luminance(DEEP) + 0.05);
  return ratio >= 4.5 ? `#${h}` : INK;
}
