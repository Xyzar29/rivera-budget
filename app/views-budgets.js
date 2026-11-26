// Budgets: one card per category with what was spent against what was
// planned. Budgets can be changed in place; over-budget categories say so
// plainly, with the exact amount over.

import { money, pct } from './format.js';
import { budgetStatus } from './store.js';
import { monthSwitcher } from './components.js';
import { progressBar } from './charts.js';

export function renderBudgets(state) {
  const ym = state.month;
  const budgets = budgetStatus(ym);
  const totalBudget = budgets.reduce((s, b) => s + b.budget, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const overCount = budgets.filter((b) => b.status === 'over').length;
  const overTotal = budgets.filter((b) => b.status === 'over').reduce((s, b) => s + -b.left, 0);

  const cards = budgets.map((b) => {
    const tone = b.status === 'over' ? 'over' : b.status === 'close' ? 'warn' : 'ok';
    const verdict = b.status === 'over'
      ? `<strong class="is-over">${money(Math.abs(b.left))} over budget</strong>`
      : b.status === 'exact'
        ? `<strong class="is-ok">Spent in full, as planned</strong>`
        : b.status === 'close'
          ? `<strong class="is-warn">${money(b.left)} left — nearly spent</strong>`
          : `<strong class="is-ok">${money(b.left)} left</strong>`;
    return `<article class="budget-card ${b.status === 'over' ? 'is-over-card' : ''}">
      <div class="budget-head">
        <span class="budget-dot" style="background:${b.color}"></span>
        <h3>${b.label}</h3>
        <span class="budget-pct">${pct(b.spent, b.budget)}%</span>
      </div>
      <p class="budget-figures"><strong>${money(b.spent)}</strong> <span class="muted">of ${money(b.budget)}</span></p>
      ${progressBar(b.used, tone)}
      <div class="budget-foot">
        ${verdict}
        <button type="button" class="btn btn-quiet btn-small" data-action="edit-budget" data-id="${b.id}" data-budget="${b.budget}">Change budget</button>
      </div>
    </article>`;
  }).join('');

  return `
  <section class="page-head">
    <div>
      <h1>Budgets</h1>
      <p class="page-sub">What the household planned to spend in each category, against what actually went out. ${overCount ? `${overCount} categor${overCount === 1 ? 'y is' : 'ies are'} over, by ${money(overTotal)} in total.` : 'Nothing is over budget this month.'}</p>
    </div>
    ${monthSwitcher(ym)}
  </section>

  <div class="stat-strip">
    <div class="stat-card"><span class="stat-label">Planned</span><strong class="stat-value">${money(totalBudget)}</strong><span class="stat-note">All categories together</span></div>
    <div class="stat-card"><span class="stat-label">Spent</span><strong class="stat-value">${money(totalSpent)}</strong><span class="stat-note">${pct(totalSpent, totalBudget)}% of the plan</span></div>
    <div class="stat-card"><span class="stat-label">Still in the plan</span><strong class="stat-value ${totalBudget - totalSpent >= 0 ? 'is-income' : 'is-over'}">${money(totalBudget - totalSpent)}</strong><span class="stat-note">${overCount} over budget</span></div>
  </div>

  <section class="budget-grid" aria-label="Category budgets">
    ${cards}
  </section>

  <section class="panel tips">
    <h2>How the Riveras set these numbers</h2>
    <ul class="tips-list">
      <li><strong>Fixed first:</strong> housing, daycare, and insurance are set from the actual bills, not guessed.</li>
      <li><strong>Groceries from receipts:</strong> the $650 comes from the last three months’ GreenMart and market totals, averaged.</li>
      <li><strong>One fun line:</strong> dining out and entertainment share a single “fun” pot in practice — if one runs over, the other gives way.</li>
      <li><strong>Savings is a bill:</strong> the $800 transfer leaves on payday, before anything else is spent.</li>
    </ul>
  </section>`;
}
