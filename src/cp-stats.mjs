// Competitive-programming card: Codeforces + LeetCode stats drawn in the same palette as the ADHD
// artwork. Static layout with one short bar-grow animation (CSS only, stops under
// prefers-reduced-motion, final frame is the un-animated state).
import { THEMES } from './adhd-art.mjs';

const UI = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

const esc = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (n) => Number(n).toLocaleString('en-US');

const W = 960;
const H = 300;
const PAD = 24;
const GAP = 16;
const CARD_W = (W - PAD * 2 - GAP) / 2;
const CARD_H = H - PAD * 2;

function stat(x, y, value, label, c, { big = false, color } = {}) {
  return `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${big ? 34 : 22}" font-weight="800" fill="${color || c.fg}">${esc(value)}</text>
<text x="${x}" y="${y + 17}" font-family="${UI}" font-size="10.5" letter-spacing="0.8" fill="${c.muted}">${esc(label.toUpperCase())}</text>`;
}

function cardFrame(x, title, c) {
  return `<rect x="${x}" y="${PAD}" width="${CARD_W}" height="${CARD_H}" rx="14" fill="${c.card}" stroke="${c.cardEdge}"/>
<text x="${x + 22}" y="${PAD + 32}" font-family="${UI}" font-size="12" font-weight="700" letter-spacing="1.4" fill="${c.accent}">${esc(title)}</text>`;
}

// One cell per week of the streak (351 days is about 50 weeks), so the strip's length is the streak.
function weekCells(x, y, width, streakDays, c) {
  const weeks = Math.max(1, Math.round(streakDays / 7));
  const step = width / weeks;
  const cells = [];
  for (let i = 0; i < weeks; i++) {
    cells.push(`<rect x="${(x + i * step).toFixed(2)}" y="${y}" width="${(step - 2).toFixed(2)}" height="16" rx="2" fill="${c.accent}"/>`);
  }
  return `<g class="grow">${cells.join('')}</g>`;
}

function codeforcesCard(cf, c) {
  const x = PAD;
  const left = x + 22;
  const barW = CARD_W - 44;
  const streakDates = cf.streakFrom && cf.streakTo ? `${cf.streakFrom} to ${cf.streakTo}` : '';
  return `${cardFrame(x, 'CODEFORCES', c)}
<text x="${x + CARD_W - 22}" y="${PAD + 32}" text-anchor="end" font-family="${MONO}" font-size="12" fill="${c.muted}">@${esc(cf.handle)}</text>
${stat(left, PAD + 92, num(cf.longestStreak), 'longest streak, days', c, { big: true, color: c.accent })}
${weekCells(left, PAD + 120, barW, cf.longestStreak, c)}
<text x="${left}" y="${PAD + 152}" font-family="${MONO}" font-size="11" fill="${c.muted}">${esc(streakDates)}</text>
${stat(left, PAD + 204, num(cf.solved), 'problems solved', c)}
${stat(left + 150, PAD + 204, num(cf.rating), `rating (${cf.rank})`, c)}
${stat(left + 300, PAD + 204, num(cf.maxRating), 'max rating', c)}`;
}

function leetcodeCard(lc, c) {
  const x = PAD + CARD_W + GAP;
  const left = x + 22;
  const barW = CARD_W - 44;
  const total = lc.easy + lc.medium + lc.hard || 1;
  const ew = (lc.easy / total) * barW;
  const mw = (lc.medium / total) * barW;
  const hw = barW - ew - mw;
  const contest = lc.contestRating
    ? `${stat(left + 130, PAD + 204, num(Math.round(lc.contestRating)), 'contest rating', c)}
${stat(left + 260, PAD + 204, num(lc.contests), `contests${lc.topPercent ? `, top ${lc.topPercent}%` : ''}`, c)}`
    : '';
  return `${cardFrame(x, 'LEETCODE', c)}
<text x="${x + CARD_W - 22}" y="${PAD + 32}" text-anchor="end" font-family="${MONO}" font-size="12" fill="${c.muted}">@${esc(lc.username)}</text>
${stat(left, PAD + 92, num(lc.solved), 'problems solved', c, { big: true, color: c.accent })}
<g class="grow">
<rect x="${left}" y="${PAD + 124}" width="${ew}" height="8" rx="4" fill="${c.fg}" opacity="0.9"/>
<rect x="${left + ew}" y="${PAD + 124}" width="${mw}" height="8" fill="${c.accent}"/>
<rect x="${left + ew + mw}" y="${PAD + 124}" width="${hw}" height="8" rx="4" fill="${c.rec}"/>
</g>
<text x="${left}" y="${PAD + 150}" font-family="${MONO}" font-size="11" fill="${c.muted}">easy ${num(lc.easy)}  ·  medium ${num(lc.medium)}  ·  hard ${num(lc.hard)}</text>
${stat(left, PAD + 204, lc.streak != null ? `${num(lc.streak)}d` : '-', 'current streak', c)}
${contest}`;
}

export function cpStatsSvg(data, themeName) {
  const c = THEMES[themeName];
  const label = [
    data.codeforces && `Codeforces: ${data.codeforces.solved} solved, rating ${data.codeforces.rating}, max ${data.codeforces.maxRating}, longest streak ${data.codeforces.longestStreak} days.`,
    data.leetcode && `LeetCode: ${data.leetcode.solved} solved.`,
  ].filter(Boolean).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">
<style>
.grow{transform-origin:left center;transform-box:fill-box;animation:grow 1.4s cubic-bezier(.2,.7,.2,1) both}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (prefers-reduced-motion: reduce){.grow{animation:none}}
</style>
<rect width="${W}" height="${H}" rx="18" fill="${c.bg}"/>
${data.codeforces ? codeforcesCard(data.codeforces, c) : ''}
${data.leetcode ? leetcodeCard(data.leetcode, c) : ''}
</svg>
`;
}
