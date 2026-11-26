// The store: the household's state, saved in localStorage, and every
// calculation the views need. Views never touch raw state directly; they ask
// the store for a month's summary, a category breakdown, or a bill's status.

import { CATEGORIES, CATEGORY_MAP, seedState } from './data.js';
import { daysInMonth } from './format.js';

const STORAGE_KEY = 'rivera-budget-v1';

let state = null;
let listeners = [];

function load() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1 && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch {
    // A damaged save falls back to the seed data below.
  }
  return seedState();
}

export function getState() {
  if (!state) state = load();
  return state;
}

export function save() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(getState()));
  } catch {
    // Private browsing can refuse storage; the site still works in memory.
  }
  for (const fn of listeners) fn();
}

export function onChange(fn) {
  listeners.push(fn);
}

export function resetDemo() {
  state = seedState();
  save();
}

export function setMonth(ym) {
  getState().month = ym;
  save();
}

export function monthTransactions(ym) {
  return getState().transactions
    .filter((t) => t.date.startsWith(ym))
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthIncome(ym) {
  return monthTransactions(ym)
    .filter((t) => t.category === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function monthSpending(ym) {
  return monthTransactions(ym)
    .filter((t) => t.category !== 'income')
    .reduce((sum, t) => sum + -t.amount, 0);
}

export function categorySpending(ym) {
  const totals = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of monthTransactions(ym)) {
    if (t.category === 'income') continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + -t.amount);
  }
  return CATEGORIES.map((c) => ({
    ...c,
    spent: Math.round((totals.get(c.id) ?? 0) * 100) / 100,
    budget: getState().budgets[c.id] ?? c.budget,
  })).sort((a, b) => b.spent - a.spent);
}

export function monthSummary(ym) {
  const income = monthIncome(ym);
  const spending = monthSpending(ym);
  const remaining = income - spending;
  const days = daysInMonth(ym);
  const today = ym === '2026-11' ? 26 : days;
  const day = Math.min(today, days);
  const dailyPace = remaining > 0 ? remaining / (days - day + 1) : 0;
  return { income, spending, remaining, days, day, dailyPace };
}

export function budgetStatus(ym) {
  return categorySpending(ym).map((c) => {
    const left = Math.round((c.budget - c.spent) * 100) / 100;
    const used = c.budget ? c.spent / c.budget : 0;
    // Exactly on budget (a fixed bill, a set transfer) is on plan, not a warning.
    const status = used > 1 ? 'over' : used === 1 ? 'exact' : used >= 0.9 ? 'close' : 'ok';
    return { ...c, left, used, status };
  });
}

export function billStatus(bill, ym) {
  const paid = bill.paidIn.includes(ym);
  const overdue = !paid && ym === '2026-11' && bill.dueDay < 26;
  const dueSoon = !paid && ym === '2026-11' && bill.dueDay >= 26 && bill.dueDay <= 30;
  return { ...bill, paid, overdue, dueSoon, categoryLabel: CATEGORY_MAP[bill.category]?.label ?? bill.category };
}

export function billsForMonth(ym) {
  return getState().bills.map((b) => billStatus(b, ym));
}

export function upcomingBills(ym) {
  return billsForMonth(ym).filter((b) => !b.paid);
}

export function goalsWithProgress() {
  return getState().goals.map((g) => ({
    ...g,
    progress: g.target ? g.saved / g.target : 0,
    remaining: Math.max(0, g.target - g.saved),
  }));
}

export function totalSaved() {
  return getState().goals.reduce((sum, g) => sum + g.saved, 0);
}

export function savingsRate(ym) {
  const income = monthIncome(ym);
  const saved = categorySpending(ym).find((c) => c.id === 'savings')?.spent ?? 0;
  return income ? saved / income : 0;
}

export function addTransaction(tx) {
  const s = getState();
  const id = `tx-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
  s.transactions.push({ id, ...tx });
  save();
  return id;
}

export function deleteTransaction(id) {
  const s = getState();
  s.transactions = s.transactions.filter((t) => t.id !== id);
  save();
}

export function setBudget(categoryId, amount) {
  getState().budgets[categoryId] = amount;
  save();
}

export function toggleBillPaid(billId, ym) {
  const s = getState();
  const bill = s.bills.find((b) => b.id === billId);
  if (!bill) return;
  bill.paidIn = bill.paidIn.includes(ym)
    ? bill.paidIn.filter((m) => m !== ym)
    : [...bill.paidIn, ym];
  save();
}

export function addBill(bill) {
  const s = getState();
  const id = `bill-${Date.now().toString(36)}`;
  s.bills.push({ id, paidIn: [], ...bill });
  save();
  return id;
}

export function contributeToGoal(goalId, amount) {
  const s = getState();
  const goal = s.goals.find((g) => g.id === goalId);
  if (!goal || !(amount > 0)) return false;
  goal.saved = Math.round((goal.saved + amount) * 100) / 100;
  s.transactions.push({
    id: `tx-${Date.now().toString(36)}`,
    date: '2026-11-26',
    merchant: `Contribution — ${goal.name}`,
    category: 'savings',
    amount: -amount,
    note: 'Added from the Goals page',
  });
  save();
  return true;
}

export function addGoal(goal) {
  const s = getState();
  const id = `goal-${Date.now().toString(36)}`;
  s.goals.push({ id, saved: 0, color: '#1e5c46', ...goal });
  save();
  return id;
}

export function monthsAvailable() {
  const months = [...new Set(getState().transactions.map((t) => t.date.slice(0, 7)))];
  return months.sort();
}
