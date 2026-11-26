// Bills: the recurring payments, when each is due, what is paid and what
// is still to come. Bills can be marked paid, and new ones added.

import { CATEGORY_MAP } from './data.js';
import { money, monthShort } from './format.js';
import { billsForMonth, upcomingBills } from './store.js';
import { categoryOptions, monthSwitcher } from './components.js';

export function renderBills(state) {
  const ym = state.month;
  const bills = billsForMonth(ym);
  const due = upcomingBills(ym);
  const dueTotal = due.reduce((s, b) => s + b.amount, 0);
  const paidTotal = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const monthTotal = bills.reduce((s, b) => s + b.amount, 0);

  const rows = bills.slice().sort((a, b) => a.dueDay - b.dueDay).map((b) => `
    <li class="bill-row ${b.paid ? 'is-paid' : ''} ${b.overdue ? 'is-overdue' : ''}">
      <span class="bill-day"><strong>${b.dueDay}</strong><span>${monthShort(ym)}</span></span>
      <div class="bill-what">
        <span class="bill-name">${b.name}</span>
        <span class="bill-meta">${b.categoryLabel} · ${b.autopay ? 'Autopay on' : 'Pay by hand'}${b.paid ? ' · Paid' : b.overdue ? ' · Overdue' : ' · Not yet paid'}</span>
      </div>
      <strong class="bill-amount">${money(b.amount)}</strong>
      <button type="button" class="btn ${b.paid ? 'btn-quiet' : 'btn-primary'} btn-small" data-action="toggle-bill" data-id="${b.id}">
        ${b.paid ? 'Mark unpaid' : 'Mark paid'}
      </button>
    </li>`).join('');

  return `
  <section class="page-head">
    <div>
      <h1>Bills</h1>
      <p class="page-sub">The payments that repeat every month, in the order they fall due. Mark one paid and the dashboard’s “still due” total drops at once.</p>
    </div>
    ${monthSwitcher(ym)}
  </section>

  <div class="stat-strip">
    <div class="stat-card"><span class="stat-label">Bills this month</span><strong class="stat-value">${money(monthTotal)}</strong><span class="stat-note">${bills.length} recurring payments</span></div>
    <div class="stat-card"><span class="stat-label">Paid</span><strong class="stat-value is-income">${money(paidTotal)}</strong><span class="stat-note">${bills.filter((b) => b.paid).length} of ${bills.length} paid</span></div>
    <div class="stat-card"><span class="stat-label">Still due</span><strong class="stat-value ${dueTotal ? 'is-over' : 'is-income'}">${money(dueTotal)}</strong><span class="stat-note">${due.length} bill${due.length === 1 ? '' : 's'} left</span></div>
  </div>

  <section class="panel">
    <ul class="bill-list">${rows}</ul>
  </section>

  <form class="form-card" data-form="add-bill">
    <h3>Add a recurring bill</h3>
    <div class="form-grid">
      <label>Bill name
        <input type="text" name="name" placeholder="e.g. City Power — electricity" required maxlength="80">
      </label>
      <label>Amount ($)
        <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required>
      </label>
      <label>Due day of the month
        <input type="number" name="dueDay" min="1" max="28" value="1" required>
      </label>
      <label>Category
        <select name="category">${categoryOptions('utilities')}</select>
      </label>
      <label class="form-wide kind-toggle"><input type="checkbox" name="autopay"> Paid automatically (autopay)</label>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn-primary">Add bill</button>
    </div>
  </form>`;
}
