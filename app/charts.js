// Charts drawn as plain SVG, no library: a spending donut and an
// income-versus-spending bar chart. Both carry a text alternative beside them
// in the views, so the figures are readable without the picture.

import { money, pct } from './format.js';

// A donut of spending by category. `segments` is [{label, spent, color}].
// `total` is the month's spending; `center` is the big figure in the middle
// and `centerLabel` the small line beneath it.
export function donutChart(segments, total, center, centerLabel) {
  const size = 220;
  const radius = 88;
  const inner = 62;
  const cx = size / 2;
  const cy = size / 2;
  const shown = segments.filter((s) => s.spent > 0);
  const totalSpent = shown.reduce((sum, s) => sum + s.spent, 0) || 1;
  let angle = -Math.PI / 2;
  const paths = shown.map((s) => {
    const share = s.spent / totalSpent;
    const sweep = share * Math.PI * 2;
    const x1 = cx + radius * Math.cos(angle);
    const y1 = cy + radius * Math.sin(angle);
    const x2 = cx + radius * Math.cos(angle + sweep);
    const y2 = cy + radius * Math.sin(angle + sweep);
    const ix1 = cx + inner * Math.cos(angle);
    const iy1 = cy + inner * Math.sin(angle);
    const ix2 = cx + inner * Math.cos(angle + sweep);
    const iy2 = cy + inner * Math.sin(angle + sweep);
    const large = sweep > Math.PI ? 1 : 0;
    angle += sweep;
    return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius} ${radius} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${ix2.toFixed(1)} ${iy2.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${ix1.toFixed(1)} ${iy1.toFixed(1)} Z" fill="${s.color}"><title>${s.label}: ${money(s.spent)} (${pct(s.spent, totalSpent)}%)</title></path>`;
  });
  return `<svg class="donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, ${money(total)} in total">
    ${paths.join('')}
    <text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-center-figure">${center}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-center-label">${centerLabel}</text>
  </svg>`;
}

// Grouped bars: one pair per month, income in pine, spending in coral.
// `months` is [{label, income, spending}].
export function trendChart(months) {
  const width = 640;
  const height = 240;
  const padLeft = 52;
  const padBottom = 28;
  const padTop = 14;
  const max = Math.max(...months.flatMap((m) => [m.income, m.spending]), 1);
  const plotW = width - padLeft - 8;
  const plotH = height - padTop - padBottom;
  const slot = plotW / months.length;
  const barW = Math.min(26, (slot - 18) / 2);
  const gridLines = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = padTop + plotH * (1 - f);
    return `<line x1="${padLeft}" y1="${y}" x2="${width - 8}" y2="${y}" class="grid-line" />
      <text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" class="axis-label">${money(max * f)}</text>`;
  });
  const bars = months.map((m, i) => {
    const x = padLeft + i * slot + (slot - barW * 2 - 6) / 2;
    const ih = (m.income / max) * plotH;
    const sh = (m.spending / max) * plotH;
    return `<g>
      <rect x="${x.toFixed(1)}" y="${(padTop + plotH - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" rx="3" class="bar-income"><title>${m.label} income: ${money(m.income)}</title></rect>
      <rect x="${(x + barW + 6).toFixed(1)}" y="${(padTop + plotH - sh).toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" rx="3" class="bar-spending"><title>${m.label} spending: ${money(m.spending)}</title></rect>
      <text x="${(padLeft + i * slot + slot / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis-label">${m.label}</text>
    </g>`;
  });
  return `<svg class="trend" viewBox="0 0 ${width} ${height}" role="img" aria-label="Income and spending by month, June to November 2026">
    ${gridLines.join('')}
    <line x1="${padLeft}" y1="${padTop + plotH}" x2="${width - 8}" y2="${padTop + plotH}" class="axis-line" />
    ${bars.join('')}
  </svg>`;
}

// A thin horizontal progress bar, used for budgets and goals.
export function progressBar(used, tone) {
  const clamped = Math.max(0, Math.min(1, used));
  return `<div class="meter" role="progressbar" aria-valuenow="${Math.round(clamped * 100)}" aria-valuemin="0" aria-valuemax="100">
    <span class="meter-fill meter-${tone}" style="width:${(clamped * 100).toFixed(1)}%"></span>
  </div>`;
}
