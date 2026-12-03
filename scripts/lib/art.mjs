/** Shared art for the generated images (Insights covers, social share images): brand colours and the node sphere. */
export const C = { deep: '#050f24', navy: '#0a1a3a', blue: '#2f7bff', cyan: '#22d3ee', ink: '#f4f8ff', muted: '#8fa3c4' };

export function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/** Fibonacci sphere, rotated and projected; near neighbours linked; depth drives size and opacity. */
export function sphere({ cx, cy, r, n = 140, seed = 1, rotY = 0.6, rotX = -0.35, hot = 0.12, lineOpacity = 0.35, glow = true }) {
  const rand = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = i * 2.399963;
    let x = Math.cos(th) * rad;
    let z = Math.sin(th) * rad;
    let yy = y;
    // rotate Y then X
    [x, z] = [x * Math.cos(rotY) - z * Math.sin(rotY), x * Math.sin(rotY) + z * Math.cos(rotY)];
    [yy, z] = [yy * Math.cos(rotX) - z * Math.sin(rotX), yy * Math.sin(rotX) + z * Math.cos(rotX)];
    pts.push({ x: cx + x * r, y: cy + yy * r, z, hot: rand() < hot });
  }
  let lines = '';
  pts.forEach((a, i) => {
    pts
      .map((b, j) => ({ b, j, d: Math.hypot(a.x - b.x, a.y - b.y) + Math.abs(a.z - b.z) * r * 0.5 }))
      .filter((o) => o.j > i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3)
      .forEach(({ b }) => {
        const depth = ((a.z + b.z) / 2 + 1) / 2;
        lines += `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="url(#lineGrad)" stroke-opacity="${(0.08 + depth * lineOpacity).toFixed(2)}" stroke-width="${(0.6 + depth * 1.2).toFixed(2)}"/>`;
      });
  });
  const dots = pts
    .sort((a, b) => a.z - b.z)
    .map((p) => {
      const depth = (p.z + 1) / 2;
      const rr = (1.4 + depth * 4.2) * (r / 300);
      const col = p.hot ? C.cyan : depth > 0.55 ? '#cfe0ff' : '#6f8fd8';
      const halo = p.hot && depth > 0.4 ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(rr * 4).toFixed(1)}" fill="${C.cyan}" opacity="0.16"/>` : '';
      return `${halo}<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${rr.toFixed(2)}" fill="${col}" opacity="${(0.35 + depth * 0.65).toFixed(2)}"/>`;
    })
    .join('');
  const g = glow ? `<circle cx="${cx}" cy="${cy}" r="${r * 1.35}" fill="url(#sphereGlow)"/>` : '';
  return { svg: `${g}<g>${lines}</g><g>${dots}</g>`, pts };
}

/** Particles drifting toward a point, like the logo's snowball picking up nodes. */
export function particles({ seed, count, x0, x1, y0, y1, toward, maxR = 3 }) {
  const rand = rng(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = x0 + rand() * (x1 - x0);
    const y = y0 + rand() * (y1 - y0);
    const r = 0.6 + rand() * maxR;
    const o = 0.15 + rand() * 0.6;
    if (toward && rand() > 0.6) {
      const len = 18 + rand() * 60;
      const a = Math.atan2(toward.y - y, toward.x - x);
      out += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - Math.cos(a) * len).toFixed(1)}" y2="${(y - Math.sin(a) * len).toFixed(1)}" stroke="${C.cyan}" stroke-opacity="${(o * 0.5).toFixed(2)}" stroke-width="${(r * 0.6).toFixed(2)}" stroke-linecap="round"/>`;
    }
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${rand() > 0.7 ? C.cyan : '#9db8ff'}" opacity="${o.toFixed(2)}"/>`;
  }
  return out;
}
