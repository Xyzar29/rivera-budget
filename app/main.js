// Bootstrap and router for the Rivera household budget site.
// Hash routes: #/ (dashboard), #/transactions, #/budgets, #/bills, #/goals,
// #/reports. One render function per route; every button and form on the
// page is handled here by delegation, so a view never wires its own events.

import { HOUSEHOLD } from './data.js';
import { getState, setMonth, save, addTransaction, deleteTransaction, setBudget, toggleBillPaid, addBill, contributeToGoal, addGoal, resetDemo, monthsAvailable } from './store.js';
import { escapeHtml, monthLabel, shiftMonth } from './format.js';
import { renderDashboard } from './views-dashboard.js';
import { renderTransactions } from './views-transactions.js';
import { renderBudgets } from './views-budgets.js';
import { renderBills } from './views-bills.js';
import { renderGoals } from './views-goals.js';
import { renderReports, transactionsCsv } from './views-reports.js';
import { modalShell } from './components.js';

const NAV = [
  { href: '#/', label: 'Dashboard', icon: '▦' },
  { href: '#/transactions', label: 'Transactions', icon: '⇄' },
  { href: '#/budgets', label: 'Budgets', icon: '◧' },
  { href: '#/bills', label: 'Bills', icon: '▤' },
  { href: '#/goals', label: 'Goals', icon: '◎' },
  { href: '#/reports', label: 'Reports', icon: '▥' },
];

const ROUTES = {
  '/': renderDashboard,
  '/transactions': renderTransactions,
  '/budgets': renderBudgets,
  '/bills': renderBills,
  '/goals': renderGoals,
  '/reports': renderReports,
};

let modal = null;
let toast = null;

function parseHash() {
  const raw = window.location.hash.slice(1) || '/';
  const [pathPart, queryPart] = raw.split('?');
  const path = ROUTES[pathPart] ? pathPart : '/';
  return { path, query: new URLSearchParams(queryPart ?? '') };
}

function shell(state, path, query) {
  const view = ROUTES[path](state, query);
  const nav = NAV.map((n) => {
    const active = (n.href === '#/' && path === '/') || (n.href !== '#/' && n.href.slice(1) === path);
    return `<a href="${n.href}" class="nav-link${active ? ' is-active' : ''}"${active ? ' aria-current="page"' : ''}><span class="nav-icon" aria-hidden="true">${n.icon}</span>${n.label}</a>`;
  }).join('');
  return `
  <header class="app-header">
    <a class="brand" href="#/"><span class="brand-mark" aria-hidden="true">$</span><span class="brand-name">Rivera Budget</span><span class="brand-sub">household money, in one place</span></a>
    <nav class="app-nav" aria-label="Sections">${nav}</nav>
    <p class="header-month">${monthLabel(state.month)}</p>
  </header>
  <main id="view">${view}</main>
  <footer class="app-footer">
    <p><strong>Rivera Budget</strong> — a demo household budget for ${escapeHtml(HOUSEHOLD.members)}. Figures are invented for this site; your own entries are saved on this device only.</p>
    <p><button type="button" class="btn btn-quiet btn-small" data-action="reset-demo">Reset demo data</button></p>
  </footer>
  ${modal ?? ''}
  ${toast ? `<p class="toast" role="status">${escapeHtml(toast)}</p>` : ''}`;
}

function render() {
  const state = getState();
  const { path, query } = parseHash();
  const root = document.getElementById('app');
  root.innerHTML = shell(state, path, query);
  document.title = `${NAV.find((n) => n.href.slice(1) === path)?.label ?? 'Dashboard'} · Rivera Budget`;
  window.scrollTo(0, 0);
}

function showToast(message) {
  toast = message;
  render();
  window.setTimeout(() => { toast = null; render(); }, 2600);
}

function downloadCsv() {
  const csv = transactionsCsv(getState());
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rivera-budget-${getState().month}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function openEditBudget(categoryId, current) {
  const label = document.querySelector(`[data-id="${categoryId}"]`)?.closest('.budget-card')?.querySelector('h3')?.textContent ?? categoryId;
  modal = modalShell(`Change the ${label} budget`, `
    <form data-form="edit-budget" data-id="${categoryId}">
      <label>Monthly budget ($)
        <input type="number" name="amount" min="0" step="1" value="${current}" required autofocus>
      </label>
      <div class="form-actions">
        <button type="button" class="btn btn-quiet" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn btn-primary">Save budget</button>
      </div>
    </form>`);
  render();
}

function handleAction(action, el) {
  const state = getState();
  if (action === 'prev-month' || action === 'next-month') {
    const months = monthsAvailable();
    const next = shiftMonth(state.month, action === 'prev-month' ? -1 : 1);
    if (months.includes(next)) { setMonth(next); render(); }
    else showToast(months.includes(state.month) ? (action === 'prev-month' ? 'June 2026 is the earliest month in this demo.' : 'November 2026 is the latest month in this demo.') : 'No more months in this demo.');
  } else if (action === 'delete-tx') {
    if (window.confirm('Delete this transaction?')) {
      deleteTransaction(el.dataset.id);
      showToast('Transaction deleted.');
    }
  } else if (action === 'toggle-bill') {
    toggleBillPaid(el.dataset.id, state.month);
    showToast('Bill updated.');
  } else if (action === 'edit-budget') {
    openEditBudget(el.dataset.id, Number(el.dataset.budget));
  } else if (action === 'close-modal') {
    modal = null;
    render();
  } else if (action === 'export-csv') {
    downloadCsv();
    showToast('CSV downloaded.');
  } else if (action === 'reset-demo') {
    if (window.confirm('Reset all data back to the demo household? Your changes will be lost.')) {
      resetDemo();
      showToast('Demo data restored.');
    }
  }
}

function handleForm(form) {
  const data = new FormData(form);
  const kind = form.dataset.form;
  const state = getState();
  if (kind === 'add-tx') {
    const amount = Number(data.get('amount'));
    const isIncome = data.get('kind') === 'income';
    if (!(amount > 0)) return;
    addTransaction({
      date: String(data.get('date')),
      merchant: String(data.get('merchant')).trim(),
      category: isIncome ? 'income' : String(data.get('category')),
      amount: isIncome ? amount : -amount,
      note: String(data.get('note') ?? '').trim(),
    });
    showToast('Transaction added.');
  } else if (kind === 'filter-tx') {
    const q = String(data.get('q') ?? '').trim();
    const cat = String(data.get('cat') ?? 'all');
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (cat !== 'all') params.set('cat', cat);
    window.location.hash = `#/transactions${params.toString() ? `?${params}` : ''}`;
  } else if (kind === 'edit-budget') {
    const amount = Number(data.get('amount'));
    if (amount >= 0) setBudget(form.dataset.id, amount);
    modal = null;
    showToast('Budget updated.');
  } else if (kind === 'add-bill') {
    addBill({
      name: String(data.get('name')).trim(),
      amount: Number(data.get('amount')),
      dueDay: Number(data.get('dueDay')),
      category: String(data.get('category')),
      autopay: data.get('autopay') === 'on',
    });
    showToast('Bill added.');
  } else if (kind === 'contribute') {
    const amount = Number(data.get('amount'));
    if (contributeToGoal(form.dataset.goal, amount)) showToast(`Added ${amount} to the goal.`);
  } else if (kind === 'add-goal') {
    addGoal({
      name: String(data.get('name')).trim(),
      target: Number(data.get('target')),
      note: String(data.get('note') ?? '').trim(),
    });
    showToast('Goal created.');
  }
}

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  if (el.tagName === 'A' && el.dataset.action === 'export-csv') event.preventDefault();
  if (el.classList.contains('modal-backdrop') && event.target !== el) return;
  handleAction(el.dataset.action, el);
});

document.addEventListener('submit', (event) => {
  const form = event.target.closest('[data-form]');
  if (!form) return;
  event.preventDefault();
  handleForm(form);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modal) {
    modal = null;
    render();
  }
});

window.addEventListener('hashchange', render);
render();
