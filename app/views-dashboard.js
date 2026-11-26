// The dashboard: the month at a glance. One bold figure — what is left to
// spend — then where the money went, how the last six months compare, what is
// still due, and how the savings goals stand.

import { CATEGORY_MAP, HOUSEHOLD } from './data.js';
import { money, monthLabel, monthShort, pct } from './format.js';
import {
  budgetStatus, categorySpending, goalsWithProgress,
  monthIncome, monthSpending, monthSummary, monthTransactions, monthsAvailable,
  savingsRate, totalSaved, upcomingBills,
} from './store.js';
import { donutChart, progressBar, trendChart } from './charts.js';
import { monthSwitcher, transactionList } from './components.js';

export function renderDashboard(state) {
  const ym = state.month;
  const summary = monthSummary(ym);
  const spent = categorySpending(ym);
  const budgets = budgetStatus(ym);
  const over = budgets.filter((b) => b.status === 'over');
  const close = budgets.filter((b) => b.status === 'close');
  const due = upcomingBills(ym);
  const dueTotal = due.reduce((sum, b) => sum + b.amount, 0);
  const goals = goalsWithProgress();
  const recent = monthTransactions(ym).slice(0, 6);
  const months = monthsAvailable();
  const trend = months.map((m) => ({
    label: monthShort(m), income: monthIncome(m), spending: monthSpending(m),
  }));
  const rate = savingsRate(ym);
  const topCategory = spent[0];

  const alerts = [];
  if (over.length) {
    alerts.push(`<p class="alert alert-over"><strong>${over.map((b) => b.label).join(', ')} ${over.length === 1 ? 'is' : 'are'} over budget.</strong> ${over.map((b) => `${b.label} is ${money(Math.abs(b.left))} over its ${money(b.budget)} budget`).join('; ')}.</p>`);
  }
  if (close.length) {
    alerts.push(`<p class="alert alert-close"><strong>${close.map((b) => b.label).join(', ')} ${close.length === 1 ? 'is' : 'are'} nearly spent.</strong> ${close.map((b) => `${money(b.left)} left of ${money(b.budget)}`).join('; ')}.</p>`);
  }
  if (due.length) {
    alerts.push(`<p class="alert alert-due"><strong>${due.length} bill${due.length === 1 ? '' : 's'} still due in ${monthLabel(ym)}</strong> — ${money(dueTotal)} in total. The next is ${due[0].name}, ${money(due[0].amount)} on the ${due[0].dueDay}th.</p>`);
  }

  const legend = spent.filter((c) => c.spent > 0).slice(0, 8).map((c) => `
    <li><span class="legend-dot" style="background:${c.color}"></span>
      <span class="legend-label">${c.label}</span>
      <span class="legend-value">${money(c.spent)}</span>
      <span class="legend-pct">${pct(c.spent, summary.spending)}%</span>
    </li>`).join('');

  const goalCards = goals.map((g) => `
    <li class="goal-mini">
      <div class="goal-mini-head"><span>${g.name}</span><strong>${money(g.saved)} <span class="muted">of ${money(g.target)}</span></strong></div>
      ${progressBar(g.progress, g.progress >= 1 ? 'done' : 'save')}
      <span class="goal-mini-note">${pct(g.saved, g.target)}% saved · ${money(g.remaining)} to go</span>
    </li>`).join('');

  const dueRows = due.slice(0, 4).map((b) => `
    <li class="bill-mini ${b.overdue ? 'is-overdue' : ''}">
      <span class="bill-mini-name">${b.name}</span>
      <span class="bill-mini-when">${b.overdue ? 'Overdue' : `Due ${b.dueDay} ${monthShort(ym)}`}</span>
      <strong>${money(b.amount)}</strong>
    </li>`).join('');

  return `
  <section class="hero">
    <div class="hero-main">
      <p class="hero-eyebrow">${HOUSEHOLD.name} · November 2026</p>
      <h1>${money(summary.remaining)} <span>left to spend</span></h1>
      <p class="hero-sub">After ${money(summary.spending)} spent of ${money(summary.income)} earned.
        At this pace, about <strong>${money(Math.round(summary.dailyPace))} a day</strong> until ${summary.days} ${monthLabel(ym).split(' ')[0]}.</p>
      <div class="hero-stats">
        <div><span class="stat-label">Income</span><strong class="stat-value is-income">${money(summary.income)}</strong></div>
        <div><span class="stat-label">Spent</span><strong class="stat-value">${money(summary.spending)}</strong></div>
        <div><span class="stat-label">Saving rate</span><strong class="stat-value">${pct(rate, 1)}%</strong></div>
        <div><span class="stat-label">Total saved</span><strong class="stat-value">${money(totalSaved())}</strong></div>
      </div>
      <div class="hero-actions">
        <a class="btn btn-light" href="#/transactions">Add a transaction</a>
        <a class="btn btn-ghost-light" href="#/budgets">Check budgets</a>
      </div>
    </div>
    <div class="hero-side">
      <p class="hero-side-title">Biggest spend so far</p>
      <p class="hero-side-big">${topCategory.label}</p>
      <p class="hero-side-note">${money(topCategory.spent)} — ${pct(topCategory.spent, summary.spending)}% of November spending, against a ${money(topCategory.budget)} budget.</p>
    </div>
  </section>

  ${alerts.length ? `<section class="alerts" aria-label="Budget alerts">${alerts.join('')}</section>` : ''}

  <div class="dash-grid">
    <section class="panel" aria-labelledby="spending-title">
      <div class="panel-head">
        <h2 id="spending-title">Where November went</h2>
        <a class="panel-link" href="#/budgets">All budgets</a>
      </div>
      <div class="donut-wrap">
        ${donutChart(spent, summary.spending, money(summary.spending), `spent in ${monthShort(ym)}`)}
        <ul class="legend">${legend}</ul>
      </div>
    </section>

    <section class="panel" aria-labelledby="trend-title">
      <div class="panel-head">
        <h2 id="trend-title">Six months: income vs spending</h2>
        <a class="panel-link" href="#/reports">Full report</a>
      </div>
      ${trendChart(trend)}
      <p class="chart-legend"><span class="swatch swatch-income"></span> Income <span class="swatch swatch-spending"></span> Spending</p>
      <p class="panel-note">Income has beaten spending in every one of the last six months. November is the dearest month so far, pushed up by the Thanksgiving shop and the $800 savings transfer.</p>
    </section>
  </div>

  <div class="dash-grid dash-grid-3">
    <section class="panel" aria-labelledby="bills-title">
      <div class="panel-head">
        <h2 id="bills-title">Bills still due</h2>
        <a class="panel-link" href="#/bills">All bills</a>
      </div>
      ${due.length ? `<ul class="bill-mini-list">${dueRows}</ul><p class="panel-note">${money(dueTotal)} still to pay this month.</p>` : '<p class="empty">Every November bill is paid.</p>'}
    </section>

    <section class="panel" aria-labelledby="goals-title">
      <div class="panel-head">
        <h2 id="goals-title">Savings goals</h2>
        <a class="panel-link" href="#/goals">All goals</a>
      </div>
      <ul class="goal-mini-list">${goalCards}</ul>
    </section>

    <section class="panel" aria-labelledby="recent-title">
      <div class="panel-head">
        <h2 id="recent-title">Latest spending</h2>
        <a class="panel-link" href="#/transactions">All transactions</a>
      </div>
      ${transactionList(recent, 'No transactions this month yet.')}
    </section>
  </div>

  <p class="month-row">${monthSwitcher(ym)}</p>`;
}
