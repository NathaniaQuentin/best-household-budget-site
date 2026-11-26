// Charts drawn as plain SVG, no library: a donut of spending by category
// and a grouped bar chart of income against spending, month by month.

import { CATEGORIES, MONTH_LABELS, MONTHS, categoryColor, categoryLabel } from './data.js';
import { money, monthTotals, spendingByCategory } from './state.js';

// Donut: each slice is a circle segment drawn with stroke-dasharray on a
// circle of radius 80, so the chart stays crisp at any size.
export function donutChart(state, month) {
  const byCategory = spendingByCategory(state, month);
  const slices = CATEGORIES.map((c) => ({ ...c, amount: byCategory[c.id] || 0 })).filter((s) => s.amount > 0);
  const total = slices.reduce((s, x) => s + x.amount, 0);
  if (total <= 0) return '<p class="empty-note">No spending recorded this month yet.</p>';

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const rings = slices
    .map((s) => {
      const frac = s.amount / total;
      const dash = frac * circumference;
      const ring = `<circle cx="110" cy="110" r="${radius}" fill="none" stroke="${s.color}" stroke-width="34" stroke-dasharray="${dash.toFixed(2)} ${(
        circumference - dash
      ).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" />`;
      offset += dash;
      return ring;
    })
    .join('');

  const legend = slices
    .map(
      (s) => `<li><span class="swatch" style="background:${s.color}"></span>${categoryLabel(s.id)}
        <b>${money(s.amount)}</b><span class="pct">${Math.round((s.amount / total) * 100)}%</span></li>`,
    )
    .join('');

  return `<div class="donut-wrap">
    <svg viewBox="0 0 220 220" role="img" aria-label="Spending by category, ${money(total)} in total" class="donut">
      <circle cx="110" cy="110" r="${radius}" fill="none" stroke="#eee7db" stroke-width="34" />
      ${rings}
      <text x="110" y="104" text-anchor="middle" class="donut-total">${money(total)}</text>
      <text x="110" y="126" text-anchor="middle" class="donut-caption">spent this month</text>
    </svg>
    <ul class="legend">${legend}</ul>
  </div>`;
}

// Grouped bars: for each month, an income bar and a spending bar side by
// side, scaled to the largest value so months stay comparable.
export function incomeVsSpendingChart(state) {
  const rows = MONTHS.map((m) => ({ month: m, ...monthTotals(state, m) }));
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent)), 1);
  const chartHeight = 170;
  const barWidth = 34;
  const gap = 10;
  const groupWidth = barWidth * 2 + gap;
  const slot = 120;
  const width = rows.length * slot + 20;

  const bars = rows
    .map((r, i) => {
      const x = 20 + i * slot;
      const incomeH = (r.income / max) * chartHeight;
      const spentH = (r.spent / max) * chartHeight;
      const y0 = 190;
      // Values run vertically inside their bars: a value above a short bar
      // would land on top of its taller neighbour and read as clutter.
      return `<g>
        <rect x="${x}" y="${(y0 - incomeH).toFixed(1)}" width="${barWidth}" height="${incomeH.toFixed(1)}" rx="4" fill="#0f766e" />
        <rect x="${x + barWidth + gap}" y="${(y0 - spentH).toFixed(1)}" width="${barWidth}" height="${spentH.toFixed(1)}" rx="4" fill="#ea580c" />
        <text x="${x + groupWidth / 2}" y="208" text-anchor="middle" class="bar-label">${MONTH_LABELS[r.month].split(' ')[0]}</text>
        <text transform="rotate(-90 ${x + barWidth / 2} ${(y0 - incomeH / 2).toFixed(1)})" x="${x + barWidth / 2}" y="${(y0 - incomeH / 2).toFixed(1)}" text-anchor="middle" class="bar-value inside">${money(r.income)}</text>
        <text transform="rotate(-90 ${x + barWidth + gap + barWidth / 2} ${(y0 - spentH / 2).toFixed(1)})" x="${x + barWidth + gap + barWidth / 2}" y="${(y0 - spentH / 2).toFixed(1)}" text-anchor="middle" class="bar-value inside">${money(r.spent)}</text>
      </g>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} 220" role="img" aria-label="Income against spending for September to November 2026" class="bars">
    <line x1="10" y1="190" x2="${width - 10}" y2="190" stroke="#d8cfc0" stroke-width="1" />
    ${bars}
  </svg>
  <p class="chart-key"><span class="swatch" style="background:#0f766e"></span>Income
  <span class="swatch" style="background:#ea580c"></span>Spending</p>`;
}
