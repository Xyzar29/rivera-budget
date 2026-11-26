// Transactions: the full ledger for a month, with search, a category
// filter, and the add-transaction form. Every row can be deleted; every
// change is saved and shows up on the dashboard at once.

import { CATEGORIES } from './data.js';
import { escapeHtml, money, moneyCents } from './format.js';
import { monthIncome, monthSpending, monthTransactions } from './store.js';
import { addTransactionForm, monthSwitcher, transactionList } from './components.js';

export function renderTransactions(state, query) {
  const ym = state.month;
  const search = (query.get('q') ?? '').trim().toLowerCase();
  const filter = query.get('cat') ?? 'all';
  let rows = monthTransactions(ym);
  if (filter !== 'all') rows = rows.filter((t) => t.category === filter);
  if (search) {
    rows = rows.filter((t) =>
      `${t.merchant} ${t.note} ${t.category}`.toLowerCase().includes(search));
  }
  const income = monthIncome(ym);
  const spending = monthSpending(ym);
  const shownSpent = rows.filter((t) => t.category !== 'income').reduce((s, t) => s + -t.amount, 0);

  const options = [{ id: 'all', label: 'All categories' }, ...CATEGORIES]
    .map((c) => `<option value="${c.id}"${c.id === filter ? ' selected' : ''}>${c.label}</option>`)
    .join('');

  return `
  <section class="page-head">
    <div>
      <h1>Transactions</h1>
      <p class="page-sub">Every dollar in and out, in the order it happened. Search, filter, add, or remove — the budgets and reports follow along.</p>
    </div>
    ${monthSwitcher(ym)}
  </section>

  <div class="stat-strip">
    <div class="stat-card"><span class="stat-label">Income</span><strong class="stat-value is-income">${money(income)}</strong><span class="stat-note">${rows.filter((t) => t.category === 'income').length} payments in</span></div>
    <div class="stat-card"><span class="stat-label">Spending</span><strong class="stat-value">${money(spending)}</strong><span class="stat-note">${rows.filter((t) => t.category !== 'income').length} payments out</span></div>
    <div class="stat-card"><span class="stat-label">Shown below</span><strong class="stat-value">${money(shownSpent)}</strong><span class="stat-note">${rows.length} transactions match</span></div>
    <div class="stat-card"><span class="stat-label">Net</span><strong class="stat-value ${income - spending >= 0 ? 'is-income' : 'is-over'}">${money(income - spending)}</strong><span class="stat-note">Income minus spending</span></div>
  </div>

  <section class="panel">
    <form class="filter-row" data-form="filter-tx" role="search">
      <label class="filter-search">Search
        <input type="search" name="q" value="${escapeHtml(search)}" placeholder="Merchant, note, category…">
      </label>
      <label>Category
        <select name="cat">${options}</select>
      </label>
      <button type="submit" class="btn btn-primary">Filter</button>
      ${search || filter !== 'all' ? '<a class="btn btn-quiet" href="#/transactions">Clear</a>' : ''}
    </form>
    ${transactionList(rows, search || filter !== 'all' ? 'Nothing matches that search. Try a different word or category.' : 'No transactions in this month yet. Add the first one below.')}
  </section>

  ${addTransactionForm(ym)}

  <p class="panel-note">Deleting a transaction removes it for good. Adding one updates the month’s totals, budgets, and charts immediately, and it is saved on this device.</p>`;
}
