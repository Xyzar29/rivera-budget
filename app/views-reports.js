// Reports: the six-month picture — the trend chart, a month-by-month
// table, the biggest single expenses, and the savings rate — plus a CSV
// export of the current month.

import { money, moneyCents, monthLabel, monthShort, pct } from './format.js';
import { categorySpending, monthIncome, monthSpending, monthsAvailable, savingsRate } from './store.js';
import { trendChart } from './charts.js';

function monthRows(months) {
  return months.map((m) => {
    const income = monthIncome(m);
    const spending = monthSpending(m);
    const net = income - spending;
    return { month: m, income, spending, net, rate: savingsRate(m) };
  });
}

export function renderReports(state) {
  const ym = state.month;
  const months = monthsAvailable();
  const rows = monthRows(months);
  const trend = rows.map((r) => ({ label: monthShort(r.month), income: r.income, spending: r.spending }));
  const best = rows.reduce((a, b) => (b.net > a.net ? b : a), rows[0]);
  const avgSpending = rows.reduce((s, r) => s + r.spending, 0) / rows.length;
  const avgIncome = rows.reduce((s, r) => s + r.income, 0) / rows.length;

  const tableRows = rows.slice().reverse().map((r) => `
    <tr class="${r.month === ym ? 'is-current' : ''}">
      <th scope="row">${monthLabel(r.month)}${r.month === ym ? ' · current' : ''}</th>
      <td class="num is-income">${money(r.income)}</td>
      <td class="num">${money(r.spending)}</td>
      <td class="num ${r.net >= 0 ? 'is-income' : 'is-over'}">${money(r.net)}</td>
      <td class="num">${pct(r.rate, 1)}%</td>
    </tr>`).join('');

  const biggest = state.transactions
    .filter((t) => t.category !== 'income' && t.category !== 'housing' && t.category !== 'savings')
    .slice()
    .sort((a, b) => a.amount - b.amount)
    .slice(0, 5)
    .map((t) => `
    <li class="tx-row">
      <div class="tx-when"><span class="tx-date">${t.date}</span></div>
      <div class="tx-what">
        <span class="tx-merchant">${t.merchant}</span>
        <span class="tx-meta">${t.category}${t.note ? ` · ${t.note}` : ''}</span>
      </div>
      <span class="tx-amount is-spend">${moneyCents(Math.abs(t.amount))}</span>
    </li>`).join('');

  const topCats = categorySpending(ym).slice(0, 5).map((c) => `
    <li><span class="legend-dot" style="background:${c.color}"></span>
      <span class="legend-label">${c.label}</span>
      <span class="legend-value">${money(c.spent)}</span>
      <span class="legend-pct">${pct(c.spent, monthSpending(ym))}%</span>
    </li>`).join('');

  return `
  <section class="page-head">
    <div>
      <h1>Reports</h1>
      <p class="page-sub">Six months of the household’s money, side by side. The best month so far was ${monthLabel(best.month)}, when the household kept ${money(best.net)} of its income.</p>
    </div>
    <a class="btn btn-primary" href="#" data-action="export-csv">Download November as CSV</a>
  </section>

  <div class="stat-strip">
    <div class="stat-card"><span class="stat-label">Average income</span><strong class="stat-value is-income">${money(Math.round(avgIncome))}</strong><span class="stat-note">Per month, Jun–Nov</span></div>
    <div class="stat-card"><span class="stat-label">Average spending</span><strong class="stat-value">${money(Math.round(avgSpending))}</strong><span class="stat-note">Per month, Jun–Nov</span></div>
    <div class="stat-card"><span class="stat-label">Average kept</span><strong class="stat-value">${money(Math.round(avgIncome - avgSpending))}</strong><span class="stat-note">${pct(avgIncome - avgSpending, avgIncome)}% of income</span></div>
  </div>

  <div class="dash-grid">
    <section class="panel" aria-labelledby="trend-title">
      <div class="panel-head"><h2 id="trend-title">Income vs spending, June to November</h2></div>
      ${trendChart(trend)}
      <p class="chart-legend"><span class="swatch swatch-income"></span> Income <span class="swatch swatch-spending"></span> Spending</p>
    </section>

    <section class="panel" aria-labelledby="topcats-title">
      <div class="panel-head"><h2 id="topcats-title">November’s biggest categories</h2></div>
      <ul class="legend legend-tall">${topCats}</ul>
      <p class="panel-note">Housing and daycare are fixed. After them, groceries is the line the household watches closest — it ran $31 over budget in November.</p>
    </section>
  </div>

  <section class="panel">
    <div class="panel-head"><h2>Month by month</h2></div>
    <div class="table-wrap">
      <table class="report-table">
        <thead><tr><th scope="col">Month</th><th scope="col" class="num">Income</th><th scope="col" class="num">Spending</th><th scope="col" class="num">Kept</th><th scope="col" class="num">Saving rate</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>
  </section>

  <section class="panel">
    <div class="panel-head"><h2>Biggest single expenses (excluding housing and savings)</h2></div>
    <ul class="tx-list">${biggest}</ul>
  </section>

  <section class="panel tips">
    <h2>What the numbers say</h2>
    <ul class="tips-list">
      <li><strong>Spending is steady:</strong> between $4,300 and $4,800 every month since June. Nothing is drifting up.</li>
      <li><strong>Groceries is the swing line:</strong> it moves $100 either way with the seasons — Thanksgiving week pushed November over.</li>
      <li><strong>The $800 transfer works:</strong> treating savings as a bill keeps the saving rate near 14% even in the dearest months.</li>
    </ul>
  </section>`;
}

export function transactionsCsv(state) {
  const ym = state.month;
  const rows = state.transactions
    .filter((t) => t.date.startsWith(ym))
    .slice()
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  const esc = (v) => `"${String(v).replaceAll('"', '""')}"`;
  const lines = ['date,merchant,category,amount,note'];
  for (const t of rows) lines.push([t.date, esc(t.merchant), t.category, t.amount.toFixed(2), esc(t.note ?? '')].join(','));
  return lines.join('\n');
}
