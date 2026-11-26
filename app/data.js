// Seed data for the Rivera household budget.
// Every figure is invented for this demo household: two salaries, a mortgage,
// two children, and six months of history (June to November 2026). November is
// written out transaction by transaction; the earlier months are generated from
// the same merchant pools with a fixed seed, so the numbers never change.

export const HOUSEHOLD = {
  name: 'The Rivera household',
  members: 'Maya & Daniel, with Sofia (8) and Leo (5)',
  currency: 'USD',
  month: '2026-11',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#1e5c46', budget: 1480 },
  { id: 'groceries', label: 'Groceries', color: '#2fa36b', budget: 650 },
  { id: 'dining', label: 'Dining out', color: '#d98e2b', budget: 220 },
  { id: 'transport', label: 'Transport', color: '#3e7cb1', budget: 340 },
  { id: 'utilities', label: 'Utilities', color: '#6c8ebf', budget: 390 },
  { id: 'kids', label: 'Kids', color: '#8a6fc0', budget: 700 },
  { id: 'health', label: 'Health', color: '#4fa8a0', budget: 180 },
  { id: 'entertainment', label: 'Entertainment', color: '#c65d7b', budget: 150 },
  { id: 'shopping', label: 'Shopping', color: '#9a7b4f', budget: 240 },
  { id: 'subscriptions', label: 'Subscriptions', color: '#7a8a99', budget: 96 },
  { id: 'personal', label: 'Personal', color: '#b08968', budget: 200 },
  { id: 'savings', label: 'Savings', color: '#2f7d5b', budget: 800 },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

// November 2026, written out in full. Amounts are dollars; income is positive,
// spending is negative. "Transfer to savings" is money moved to the goals.
export const NOVEMBER_TRANSACTIONS = [
  { date: '2026-11-01', merchant: 'Maya — salary, Northside Clinic', category: 'income', amount: 3400, note: 'Monthly pay' },
  { date: '2026-11-01', merchant: 'First National Bank — mortgage', category: 'housing', amount: -1480, note: 'Monthly payment' },
  { date: '2026-11-01', merchant: 'Little Oaks Daycare', category: 'kids', amount: -620, note: 'Leo, November' },
  { date: '2026-11-02', merchant: 'GreenMart', category: 'groceries', amount: -142.6, note: 'Weekly shop' },
  { date: '2026-11-03', merchant: 'City Power — electricity', category: 'utilities', amount: -128.4, note: 'October usage' },
  { date: '2026-11-04', merchant: 'Shell — fuel', category: 'transport', amount: -46.2, note: '' },
  { date: '2026-11-05', merchant: 'Taqueria El Sol', category: 'dining', amount: -38.5, note: 'Dinner out' },
  { date: '2026-11-06', merchant: 'City Water', category: 'utilities', amount: -64.1, note: '' },
  { date: '2026-11-07', merchant: 'GreenMart', category: 'groceries', amount: -96.35, note: 'Weekly shop' },
  { date: '2026-11-07', merchant: 'Daniel — freelance, logo design', category: 'income', amount: 320, note: 'Side work' },
  { date: '2026-11-08', merchant: 'FiberLink — internet', category: 'utilities', amount: -79, note: '' },
  { date: '2026-11-09', merchant: 'Riverside Cinema', category: 'entertainment', amount: -42, note: 'Family movie, 4 tickets' },
  { date: '2026-11-10', merchant: 'CVS Pharmacy', category: 'health', amount: -28.75, note: 'Cold medicine' },
  { date: '2026-11-11', merchant: 'GreenMart', category: 'groceries', amount: -118.2, note: 'Weekly shop' },
  { date: '2026-11-12', merchant: 'Metro Transit — bus pass', category: 'transport', amount: -60, note: 'Daniel, monthly pass' },
  { date: '2026-11-13', merchant: 'AquaKids Swim School', category: 'kids', amount: -85, note: 'Sofia, November lessons' },
  { date: '2026-11-14', merchant: 'Shell — fuel', category: 'transport', amount: -44.8, note: '' },
  { date: '2026-11-15', merchant: 'Daniel — salary, Brightline Studio', category: 'income', amount: 2450, note: 'Monthly pay' },
  { date: '2026-11-15', merchant: 'Tello Mobile — phones', category: 'utilities', amount: -112, note: 'Two lines' },
  { date: '2026-11-15', merchant: 'Transfer to savings', category: 'savings', amount: -800, note: 'Automatic transfer' },
  { date: '2026-11-16', merchant: 'Mario’s Pizza', category: 'dining', amount: -32.4, note: 'Friday pizza night' },
  { date: '2026-11-17', merchant: 'GreenMart', category: 'groceries', amount: -131.75, note: 'Weekly shop' },
  { date: '2026-11-18', merchant: 'Geico — car insurance', category: 'transport', amount: -148, note: 'Monthly premium' },
  { date: '2026-11-19', merchant: 'Target', category: 'shopping', amount: -64.9, note: 'Leo’s school shoes' },
  { date: '2026-11-20', merchant: 'StreamBox — Netflix + Hulu', category: 'subscriptions', amount: -42, note: '' },
  { date: '2026-11-21', merchant: 'FitLife Gym', category: 'health', amount: -54, note: 'Maya, monthly' },
  { date: '2026-11-22', merchant: 'GreenMart', category: 'groceries', amount: -104.6, note: 'Weekly shop' },
  { date: '2026-11-23', merchant: 'Blue Bottle Coffee', category: 'dining', amount: -12.8, note: 'Coffee with Ana' },
  { date: '2026-11-24', merchant: 'Clip Joint — haircut', category: 'personal', amount: -38, note: 'Maya' },
  { date: '2026-11-25', merchant: 'Shell — fuel', category: 'transport', amount: -52.4, note: '' },
  { date: '2026-11-26', merchant: 'GreenMart', category: 'groceries', amount: -87.45, note: 'Thanksgiving shop' },
  { date: '2026-11-26', merchant: 'Chapter & Verse Books', category: 'shopping', amount: -24.6, note: 'Books for Sofia' },
];

// Merchant pools for the earlier months. Each entry is [merchant, category,
// low, high] in dollars; the generator picks a date and an amount in range.
const POOLS = [
  ['GreenMart', 'groceries', 82, 152],
  ['GreenMart', 'groceries', 82, 152],
  ['Corner Market', 'groceries', 34, 71],
  ['Shell — fuel', 'transport', 38, 52],
  ['Shell — fuel', 'transport', 38, 52],
  ['Metro Transit — bus pass', 'transport', 60, 60],
  ['Taqueria El Sol', 'dining', 28, 52],
  ['Mario’s Pizza', 'dining', 26, 44],
  ['Noodle House', 'dining', 31, 58],
  ['City Power — electricity', 'utilities', 104, 142],
  ['City Water', 'utilities', 58, 71],
  ['FiberLink — internet', 'utilities', 79, 79],
  ['Tello Mobile — phones', 'utilities', 112, 112],
  ['Geico — car insurance', 'transport', 148, 148],
  ['First National Bank — mortgage', 'housing', 1480, 1480],
  ['Little Oaks Daycare', 'kids', 620, 620],
  ['AquaKids Swim School', 'kids', 85, 85],
  ['CVS Pharmacy', 'health', 18, 46],
  ['FitLife Gym', 'health', 54, 54],
  ['Riverside Cinema', 'entertainment', 34, 58],
  ['Target', 'shopping', 42, 96],
  ['Chapter & Verse Books', 'shopping', 18, 41],
  ['StreamBox — Netflix + Hulu', 'subscriptions', 42, 42],
  ['Clip Joint — haircut', 'personal', 32, 48],
  ['Transfer to savings', 'savings', 800, 800],
];

const FIXED_MONTH_DAYS = { '2026-06': 30, '2026-07': 31, '2026-08': 31, '2026-09': 30, '2026-10': 31 };

// A tiny deterministic generator: the same seed always gives the same months.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateMonth(month, seed) {
  const rand = mulberry32(seed);
  const days = FIXED_MONTH_DAYS[month];
  const out = [
    { date: `${month}-01`, merchant: 'Maya — salary, Northside Clinic', category: 'income', amount: 3400, note: 'Monthly pay' },
    { date: `${month}-15`, merchant: 'Daniel — salary, Brightline Studio', category: 'income', amount: 2450, note: 'Monthly pay' },
  ];
  const picked = new Set();
  for (const [merchant, category, low, high] of POOLS) {
    const key = `${merchant}|${category}`;
    if (picked.has(key) && merchant !== 'GreenMart' && merchant !== 'Shell — fuel') continue;
    picked.add(key);
    const day = 1 + Math.floor(rand() * days);
    const amount = Math.round((low + rand() * (high - low)) * 100) / 100;
    out.push({ date: `${month}-${String(day).padStart(2, '0')}`, merchant, category, amount: -amount, note: '' });
  }
  // A little month-to-month variation: one extra outing and one extra shop.
  const extraDay = 3 + Math.floor(rand() * (days - 5));
  out.push({ date: `${month}-${String(extraDay).padStart(2, '0')}`, merchant: 'Farmers Market', category: 'groceries', amount: -(28 + Math.round(rand() * 30)), note: 'Saturday market' });
  out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return out;
}

export function seedTransactions() {
  const months = [
    ['2026-06', 11], ['2026-07', 23], ['2026-08', 37], ['2026-09', 51], ['2026-10', 67],
  ];
  const all = [];
  for (const [month, seed] of months) all.push(...generateMonth(month, seed));
  all.push(...NOVEMBER_TRANSACTIONS);
  return all.map((t, i) => ({ id: `seed-${i + 1}`, ...t }));
}

export const BILLS = [
  { id: 'bill-mortgage', name: 'Mortgage — First National Bank', amount: 1480, dueDay: 1, autopay: true, category: 'housing', paidIn: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] },
  { id: 'bill-daycare', name: 'Little Oaks Daycare — Leo', amount: 620, dueDay: 1, autopay: true, category: 'kids', paidIn: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] },
  { id: 'bill-electric', name: 'City Power — electricity', amount: 128, dueDay: 3, autopay: false, category: 'utilities', paidIn: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] },
  { id: 'bill-water', name: 'City Water', amount: 64, dueDay: 6, autopay: false, category: 'utilities', paidIn: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] },
  { id: 'bill-internet', name: 'FiberLink — internet', amount: 79, dueDay: 8, autopay: true, category: 'utilities', paidIn: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] },
  { id: 'bill-phones', name: 'Tello Mobile — phones', amount: 112, dueDay: 15, autopay: true, category: 'utilities', paidIn: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] },
  { id: 'bill-insurance', name: 'Geico — car insurance', amount: 148, dueDay: 18, autopay: true, category: 'transport', paidIn: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] },
  { id: 'bill-streaming', name: 'StreamBox — Netflix + Hulu', amount: 42, dueDay: 20, autopay: true, category: 'subscriptions', paidIn: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] },
  { id: 'bill-gym', name: 'FitLife Gym — Maya', amount: 54, dueDay: 21, autopay: true, category: 'health', paidIn: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] },
  { id: 'bill-trash', name: 'GreenWaste — trash & recycling', amount: 38, dueDay: 25, autopay: false, category: 'utilities', paidIn: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10'] },
  { id: 'bill-swim', name: 'AquaKids Swim School — Sofia', amount: 85, dueDay: 13, autopay: false, category: 'kids', paidIn: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] },
];

export const GOALS = [
  { id: 'goal-emergency', name: 'Emergency fund', target: 6000, saved: 4250, note: 'Three months of essentials, for the unexpected.', color: '#1e5c46' },
  { id: 'goal-holiday', name: 'Family holiday — Oregon coast', target: 2400, saved: 1050, note: 'A week by the sea next summer.', color: '#3e7cb1' },
  { id: 'goal-car', name: 'Next car — down payment', target: 8000, saved: 2300, note: 'Replacing the 2014 Civic in 2027.', color: '#d98e2b' },
];

export function seedState() {
  return {
    version: 1,
    month: HOUSEHOLD.month,
    transactions: seedTransactions(),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    bills: BILLS,
    goals: GOALS,
  };
}
