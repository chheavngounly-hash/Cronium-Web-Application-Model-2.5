// Deterministic, zero-dependency editorial SVG data-URI generators so every single
// one of the 20 profiles and 20 Seed posts has a 100% unique, local, crisp visual.

function toSvgUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export interface PortraitSpec {
  bgFrom: string;
  bgTo: string;
  skin: string;
  hair: string;
  shirt: string;
  accent: string;
  hairStyle: 'short' | 'bob' | 'long' | 'curly' | 'bun';
  glasses?: boolean;
}

export function createEditorialPortrait(spec: PortraitSpec): string {
  const { bgFrom, bgTo, skin, hair, shirt, accent, hairStyle, glasses } = spec;

  const hairBack =
    hairStyle === 'long'
      ? `<path d="M56 76 C56 44 144 44 144 76 L148 156 C132 162 68 162 52 156 Z" fill="${hair}"/>`
      : hairStyle === 'bob'
        ? `<path d="M58 76 C58 44 142 44 142 76 L144 128 C126 134 74 134 56 128 Z" fill="${hair}"/>`
        : hairStyle === 'curly'
          ? `<g fill="${hair}"><circle cx="66" cy="72" r="20"/><circle cx="134" cy="72" r="20"/><circle cx="84" cy="54" r="22"/><circle cx="116" cy="54" r="22"/><circle cx="100" cy="48" r="22"/><circle cx="62" cy="96" r="16"/><circle cx="138" cy="96" r="16"/></g>`
          : hairStyle === 'bun'
            ? `<circle cx="100" cy="38" r="18" fill="${hair}"/><path d="M62 74 C62 46 138 46 138 74 L136 108 L64 108 Z" fill="${hair}"/>`
            : `<path d="M64 76 C64 46 136 46 136 76 L134 94 C120 74 80 74 66 94 Z" fill="${hair}"/>`;

  const hairFront =
    hairStyle === 'short'
      ? `<path d="M66 74 C76 52 124 52 134 74 C122 64 84 62 66 74 Z" fill="${hair}"/>`
      : hairStyle === 'curly'
        ? `<path d="M66 72 C76 56 124 56 134 72 C120 66 80 66 66 72 Z" fill="${hair}"/>`
        : `<path d="M64 78 C72 50 128 50 136 78 C122 62 104 58 64 78 Z" fill="${hair}"/>`;

  const glassesMarkup = glasses
    ? `<g stroke="#1E293B" stroke-width="2.4" fill="rgba(255,255,255,0.18)">
         <rect x="74" y="84" width="21" height="14" rx="5"/>
         <rect x="105" y="84" width="21" height="14" rx="5"/>
         <line x1="95" y1="90" x2="105" y2="90"/>
       </g>`
    : '';

  return toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bgFrom}"/>
          <stop offset="100%" stop-color="${bgTo}"/>
        </linearGradient>
        <radialGradient id="glow" cx="72%" cy="22%" r="55%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="200" height="200" fill="url(#bg)"/>
      <rect width="200" height="200" fill="url(#glow)"/>
      <circle cx="158" cy="44" r="36" fill="${accent}" opacity="0.14"/>
      <rect x="18" y="24" width="52" height="128" rx="8" fill="#FFFFFF" opacity="0.06"/>
      ${hairBack}
      <path d="M40 200 C44 152 68 138 100 138 C132 138 156 152 160 200 Z" fill="${shirt}"/>
      <path d="M84 139 L100 162 L116 139 Z" fill="${accent}" opacity="0.9"/>
      <rect x="89" y="118" width="22" height="26" rx="10" fill="${skin}"/>
      <ellipse cx="100" cy="92" rx="31" ry="36" fill="${skin}"/>
      <circle cx="86" cy="91" r="3" fill="#0F172A"/>
      <circle cx="114" cy="91" r="3" fill="#0F172A"/>
      <path d="M89 107 C94 112 106 112 111 107" fill="none" stroke="#7C2D12" stroke-width="2.5" stroke-linecap="round" opacity="0.65"/>
      ${hairFront}
      ${glassesMarkup}
    </svg>
  `);
}

export interface CoverSpec {
  c1: string;
  c2: string;
  c3: string;
  accent: string;
  motif: 'alpine' | 'arch' | 'waves' | 'grid' | 'horizon' | 'orbit';
}

export function createEditorialCover(spec: CoverSpec): string {
  const { c1, c2, c3, accent, motif } = spec;

  const shapes: Record<CoverSpec['motif'], string> = {
    alpine: `
      <path d="M0 300 L180 140 L340 230 L560 95 L790 245 L960 175 L960 360 L0 360 Z" fill="${c3}" opacity="0.7"/>
      <path d="M0 340 L240 190 L460 280 L710 155 L960 265 L960 360 L0 360 Z" fill="#020617" opacity="0.52"/>
      <circle cx="760" cy="82" r="38" fill="${accent}" opacity="0.85"/>
    `,
    arch: `
      <g opacity="0.22" stroke="#FFFFFF" stroke-width="1.5" fill="none">
        <path d="M80 360 L80 140 A110 110 0 0 1 300 140 L300 360"/>
        <path d="M370 360 L370 110 A120 120 0 0 1 610 110 L610 360"/>
        <path d="M680 360 L680 150 A100 100 0 0 1 880 150 L880 360"/>
      </g>
      <circle cx="490" cy="110" r="95" fill="${accent}" opacity="0.28"/>
    `,
    waves: `
      <path d="M0 220 C180 150 320 290 520 210 C700 135 820 250 960 185 L960 360 L0 360 Z" fill="${accent}" opacity="0.3"/>
      <path d="M0 265 C220 210 380 320 600 245 C760 190 860 280 960 240 L960 360 L0 360 Z" fill="${c3}" opacity="0.65"/>
    `,
    grid: `
      <g stroke="${accent}" stroke-opacity="0.24" stroke-width="1">
        <line x1="0" y1="80" x2="960" y2="80"/><line x1="0" y1="160" x2="960" y2="160"/><line x1="0" y1="240" x2="960" y2="240"/>
        <line x1="160" y1="0" x2="160" y2="360"/><line x1="320" y1="0" x2="320" y2="360"/><line x1="480" y1="0" x2="480" y2="360"/>
        <line x1="640" y1="0" x2="640" y2="360"/><line x1="800" y1="0" x2="800" y2="360"/>
      </g>
      <rect x="520" y="70" width="260" height="170" rx="18" fill="${accent}" opacity="0.2"/>
      <circle cx="240" cy="160" r="76" fill="${c3}" opacity="0.45"/>
    `,
    horizon: `
      <rect x="0" y="215" width="960" height="145" fill="${c3}" opacity="0.72"/>
      <circle cx="480" cy="215" r="92" fill="${accent}" opacity="0.78"/>
      <line x1="0" y1="215" x2="960" y2="215" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2"/>
    `,
    orbit: `
      <g fill="none" stroke="${accent}" stroke-opacity="0.38" stroke-width="1.8">
        <ellipse cx="480" cy="180" rx="340" ry="86" transform="rotate(-11 480 180)"/>
        <ellipse cx="480" cy="180" rx="240" ry="64" transform="rotate(14 480 180)"/>
      </g>
      <circle cx="480" cy="180" r="56" fill="${accent}" opacity="0.34"/>
      <circle cx="755" cy="142" r="10" fill="#FFFFFF" opacity="0.85"/>
    `,
  };

  return toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 360">
      <defs>
        <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="55%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
      </defs>
      <rect width="960" height="360" fill="url(#cg)"/>
      ${shapes[motif]}
    </svg>
  `);
}

export interface SeedDiagramSpec {
  bg1: string;
  bg2: string;
  accent: string;
  accent2: string;
  kicker: string;
  headline: string;
  metricA: string;
  metricALabel: string;
  metricB: string;
  metricBLabel: string;
  bars: number[];
}

export function createSeedTechnicalVisual(spec: SeedDiagramSpec): string {
  const { bg1, bg2, accent, accent2, kicker, headline, metricA, metricALabel, metricB, metricBLabel, bars } = spec;

  const barMarkup = bars
    .map((v, i) => {
      const h = Math.max(24, Math.min(180, Math.round(v * 1.75)));
      const x = 520 + i * 54;
      const y = 340 - h;
      const fill = i === bars.length - 1 ? accent : i >= bars.length - 2 ? accent2 : 'rgba(255,255,255,0.22)';
      return `<rect x="${x}" y="${y}" width="36" height="${h}" rx="8" fill="${fill}"/>`;
    })
    .join('');

  return toSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="sb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
        <radialGradient id="sg" cx="82%" cy="18%" r="55%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="960" height="540" fill="url(#sb)"/>
      <rect width="960" height="540" fill="url(#sg)"/>
      <g stroke="rgba(255,255,255,0.07)" stroke-width="1">
        <line x1="0" y1="120" x2="960" y2="120"/>
        <line x1="0" y1="240" x2="960" y2="240"/>
        <line x1="0" y1="360" x2="960" y2="360"/>
        <line x1="480" y1="40" x2="480" y2="500"/>
      </g>
      <text x="64" y="102" fill="${accent2}" font-family="Plus Jakarta Sans, sans-serif" font-size="18" font-weight="700" letter-spacing="1.4">${kicker}</text>
      <text x="64" y="162" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="38" font-weight="800">${headline}</text>
      <rect x="64" y="218" width="368" height="122" rx="20" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)"/>
      <text x="92" y="274" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="40" font-weight="800">${metricA}</text>
      <text x="92" y="310" fill="rgba(226,232,240,0.78)" font-family="Plus Jakarta Sans, sans-serif" font-size="17" font-weight="500">${metricALabel}</text>
      <rect x="64" y="362" width="368" height="106" rx="20" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.1)"/>
      <text x="92" y="414" fill="${accent2}" font-family="JetBrains Mono, monospace" font-size="34" font-weight="800">${metricB}</text>
      <text x="92" y="446" fill="rgba(226,232,240,0.74)" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="500">${metricBLabel}</text>
      <rect x="492" y="128" width="404" height="340" rx="24" fill="rgba(2,6,23,0.42)" stroke="rgba(255,255,255,0.12)"/>
      <line x1="516" y1="340" x2="870" y2="340" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/>
      ${barMarkup}
      <text x="520" y="394" fill="rgba(226,232,240,0.7)" font-family="JetBrains Mono, monospace" font-size="15">BENCHMARK TELEMETRY · VERIFIED RUN</text>
      <circle cx="534" cy="430" r="6" fill="${accent}"/>
      <text x="550" y="435" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="600">Production Snapshot</text>
    </svg>
  `);
}
