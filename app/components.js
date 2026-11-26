// Shared pieces every view reuses: the month switcher, transaction rows,
// the add-transaction form, and the modal shell.

import { CATEGORIES, CATEGORY_MAP } from './data.js';
import { dayLabel, escapeHtml, moneyCents, monthLabel, shiftMonth } from './format.js';

export function monthSwitcher(current) {
  return `<div class="month-switch" role="group" aria-label="Choose a month">
    <button type="button" class="switch-btn" data-action="prev-month" aria-label="Previous month">‹</button>
    <span class="switch-label">${monthLabel(current)}</span>
    <button type="button" class="switch-btn" data-action="next-month" aria-label="Next month">›</button>
  </div>`;
}

export function categoryDot(categoryId) {
  const color = CATEGORY_MAP[categoryId]?.color ?? '#7a8a99';
  return `<span class="dot" style="background:${color}" aria-hidden="true"></span>`;
}

export function transactionRow(t) {
  const isIncome = t.category === 'income';
  const label = isIncome ? 'Income' : (CATEGORY_MAP[t.category]?.label ?? t.category);
  return `<li class="tx-row">
    <div class="tx-when"><span class="tx-date">${dayLabel(t.date)}</span></div>
    <div class="tx-what">
      <span class="tx-merchant">${escapeHtml(t.merchant)}</span>
      <span class="tx-meta">${isIncome ? '' : categoryDot(t.category)}${escapeHtml(label)}${t.note ? ` · ${escapeHtml(t.note)}` : ''}</span>
    </div>
    <span class="tx-amount ${isIncome ? 'is-income' : 'is-spend'}">${isIncome ? '+' : '−'}${moneyCents(Math.abs(t.amount))}</span>
    <button type="button" class="tx-delete" data-action="delete-tx" data-id="${t.id}" aria-label="Delete ${escapeHtml(t.merchant)}">×</button>
  </li>`;
}

export function transactionList(transactions, emptyText) {
  if (!transactions.length) {
    return `<p class="empty">${escapeHtml(emptyText)}</p>`;
  }
  return `<ul class="tx-list">${transactions.map(transactionRow).join('')}</ul>`;
}

export function categoryOptions(selectedId) {
  return CATEGORIES.map((c) =>
    `<option value="${c.id}"${c.id === selectedId ? ' selected' : ''}>${c.label}</option>`).join('');
}

export function addTransactionForm(ym) {
  const day = ym === '2026-11' ? '26' : '01';
  return `<form class="form-card" data-form="add-tx">
    <h3>Add a transaction</h3>
    <div class="form-grid">
      <label>Date
        <input type="date" name="date" value="${ym}-${day}" required>
      </label>
      <label>Merchant or description
        <input type="text" name="merchant" placeholder="e.g. GreenMart" required maxlength="80">
      </label>
      <label>Category
        <select name="category">${categoryOptions('groceries')}</select>
      </label>
      <label>Amount ($)
        <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required>
      </label>
      <label class="form-wide">Note <span class="optional">(optional)</span>
        <input type="text" name="note" placeholder="e.g. Weekly shop" maxlength="120">
      </label>
    </div>
    <div class="form-actions">
      <label class="kind-toggle"><input type="radio" name="kind" value="spend" checked> Spending</label>
      <label class="kind-toggle"><input type="radio" name="kind" value="income"> Income</label>
      <button type="submit" class="btn btn-primary">Add transaction</button>
    </div>
  </form>`;
}

export function modalShell(title, bodyHtml) {
  return `<div class="modal-backdrop" data-action="close-modal">
    <div class="modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}" data-modal>
      <div class="modal-head">
        <h3>${escapeHtml(title)}</h3>
        <button type="button" class="modal-close" data-action="close-modal" aria-label="Close">×</button>
      </div>
      ${bodyHtml}
    </div>
  </div>`;
}
