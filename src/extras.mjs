// Tech-stack card and certification rows, drawn in the same palette as the ADHD artwork.
// CSS animation only: the un-animated state is the final frame, and prefers-reduced-motion
// switches the motion off.
import { THEMES } from './adhd-art.mjs';

const UI = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const W = 960;

const esc = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const REDUCED = '@media (prefers-reduced-motion: reduce){.chip,.row{animation:none}}';

/**
 * groups: [{ label: 'Languages', items: ['Python', ...] }]
 */
export function stackSvg(groups, themeName) {
  const c = THEMES[themeName];
  const LABEL_X = 28;
  const CHIP_X0 = 200;
  const RIGHT = W - 28;
  const CHIP_H = 26;
  const GAP = 8;
  const LINE = 34;
  let y = 22;
  let index = 0;
  const parts = [];

  groups.forEach((group, groupIndex) => {
    let x = CHIP_X0;
    let line = 0;
    parts.push(
      `<text x="${LABEL_X}" y="${y + 18}" font-family="${UI}" font-size="11" font-weight="700" letter-spacing="1.2" fill="${c.accent}">${esc(group.label.toUpperCase())}</text>`
    );
    for (const item of group.items) {
      const width = Math.ceil(item.length * 6.5 + 24);
      if (x + width > RIGHT) {
        x = CHIP_X0;
        line += 1;
      }
      const top = y + line * LINE;
      const delay = Math.min(index * 0.03, 1.4).toFixed(2);
      parts.push(
        `<g class="chip" style="animation-delay:${delay}s"><rect x="${x}" y="${top}" width="${width}" height="${CHIP_H}" rx="7" fill="${c.chip}" stroke="${c.cardEdge}"/><text x="${x + width / 2}" y="${top + 17}" text-anchor="middle" font-family="${UI}" font-size="12.5" fill="${c.fg}">${esc(item)}</text></g>`
      );
      x += width + GAP;
      index += 1;
    }
    y += (line + 1) * LINE + 8;
    if (groupIndex < groups.length - 1) {
      parts.push(`<line x1="${LABEL_X}" x2="${W - 28}" y1="${y - 6}" y2="${y - 6}" stroke="${c.cardEdge}" stroke-width="1" opacity="0.7"/>`);
      y += 8;
    }
  });

  const height = y + 14;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${height}" width="${W}" height="${height}" role="img" aria-label="Tech stack: ${esc(groups.map((g) => `${g.label}: ${g.items.join(', ')}`).join('. '))}">
<style>
.chip{animation:pop .5s cubic-bezier(.2,.7,.2,1) both}
@keyframes pop{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
${REDUCED}
</style>
<rect width="${W}" height="${height}" rx="18" fill="${c.card}" stroke="${c.cardEdge}"/>
${parts.join('\n')}
</svg>
`;
}

/**
 * entry: { tag, title, meta, result, link }
 * One row per file so each row can be its own link and slide in on its own delay.
 */
export function certRowSvg(entry, index, themeName) {
  const c = THEMES[themeName];
  const H = 64;
  const hasLink = Boolean(entry.link);
  const delay = (index * 0.12).toFixed(2);
  const tagW = 96; // one width for every row so the titles line up
  const textX = 24 + tagW + 18;
  const resultX = W - (hasLink ? 52 : 24);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(`${entry.title}. ${entry.meta}. ${entry.result}.`)}">
<style>
.row{animation:slide .6s cubic-bezier(.2,.7,.2,1) both}
@keyframes slide{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}
${REDUCED}
</style>
<g class="row" style="animation-delay:${delay}s">
<rect x="1" y="5" width="${W - 2}" height="${H - 10}" rx="12" fill="${c.card}" stroke="${c.cardEdge}"/>
<rect x="24" y="19" width="${tagW}" height="26" rx="7" fill="${c.accent}"/>
<text x="${24 + tagW / 2}" y="36.5" text-anchor="middle" font-family="${MONO}" font-size="11.5" font-weight="800" letter-spacing="0.8" fill="${c.bg}">${esc(entry.tag)}</text>
<text x="${textX}" y="29" font-family="${UI}" font-size="15" font-weight="700" fill="${c.fg}">${esc(entry.title)}</text>
<text x="${textX}" y="47" font-family="${UI}" font-size="12" fill="${c.muted}">${esc(entry.meta)}</text>
<text x="${resultX}" y="37" text-anchor="end" font-family="${MONO}" font-size="13.5" font-weight="800" fill="${c.accent}">${esc(entry.result)}</text>
${hasLink ? `<path d="M${W - 40} 40 L${W - 26} 26 M${W - 38} 26 H${W - 26} V38" fill="none" stroke="${c.muted}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
</g>
</svg>
`;
}
