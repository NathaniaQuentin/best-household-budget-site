// Household state: loading, saving and doing the sums.
// The ledger lives in the page's own localStorage, so the household's edits
// survive a reload and nothing ever leaves the browser. The seed in data.js
// is only used the first time the site is opened.

import {
  CATEGORIES,
  DEFAULT_MONTH,
  MONTHS,
  SEED_BUDGETS,
  SEED_GOALS,
  SEED_TRANSACTIONS,
} from './data.js';

const STORAGE_KEY = 'andara-budget-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function freshState() {
  return {
    month: DEFAULT_MONTH,
    transactions: clone(SEED_TRANSACTIONS),
    budgets: { ...SEED_BUDGETS },
    goals: clone(SEED_GOALS),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !parsed.budgets || !Array.isArray(parsed.goals)) {
      return freshState();
    }
    if (!MONTHS.includes(parsed.month)) parsed.month = DEFAULT_MONTH;
    return parsed;
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the page keeps working in memory.
  }
}

export function resetState() {
  const state = freshState();
  saveState(state);
  return state;
}

// ---- Months ---------------------------------------------------------------

export function monthIndex(month) {
  return MONTHS.indexOf(month);
}

export function previousMonth(month) {
  const i = monthIndex(month);
  return i > 0 ? MONTHS[i - 1] : null;
}

export function nextMonth(month) {
  const i = monthIndex(month);
  return i >= 0 && i < MONTHS.length - 1 ? MONTHS[i + 1] : null;
}

// ---- Sums -----------------------------------------------------------------

export function transactionsForMonth(state, month) {
  return state.transactions
    .filter((t) => t.date.slice(0, 7) === month)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthTotals(state, month) {
  let income = 0;
  let spent = 0;
  for (const t of state.transactions) {
    if (t.date.slice(0, 7) !== month) continue;
    if (t.type === 'income') income += t.amount;
    else spent += t.amount;
  }
  return { income, spent, left: income - spent };
}

export function spendingByCategory(state, month) {
  const totals = {};
  for (const c of CATEGORIES) totals[c.id] = 0;
  for (const t of state.transactions) {
    if (t.date.slice(0, 7) !== month || t.type !== 'expense') continue;
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  }
  return totals;
}

export function budgetStatus(state, month) {
  const spent = spendingByCategory(state, month);
  return CATEGORIES.map((c) => {
    const limit = state.budgets[c.id] || 0;
    const used = spent[c.id] || 0;
    return {
      ...c,
      limit,
      used,
      remaining: limit - used,
      pct: limit > 0 ? Math.round((used / limit) * 100) : 0,
      over: used > limit,
    };
  });
}

export function goalsSummary(state) {
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  return { totalTarget, totalSaved, pct: totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0 };
}

// ---- Editing ---------------------------------------------------------------

export function nextTransactionId(state) {
  return `t-user-${Date.now().toString(36)}-${state.transactions.length}`;
}

export function addTransaction(state, entry) {
  const tx = { id: nextTransactionId(state), ...entry, amount: Number(entry.amount) };
  state.transactions.push(tx);
  saveState(state);
  return tx;
}

export function updateTransaction(state, id, entry) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return false;
  tx.date = entry.date;
  tx.description = entry.description;
  tx.category = entry.category;
  tx.type = entry.type;
  tx.amount = Number(entry.amount);
  saveState(state);
  return true;
}

export function deleteTransaction(state, id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (state.transactions.length !== before) saveState(state);
  return state.transactions.length !== before;
}

export function setBudget(state, categoryId, limit) {
  state.budgets[categoryId] = Math.max(0, Number(limit) || 0);
  saveState(state);
}

export function addGoal(state, entry) {
  const goal = {
    id: `goal-user-${Date.now().toString(36)}`,
    name: entry.name,
    target: Number(entry.target),
    saved: Number(entry.saved) || 0,
    deadline: entry.deadline || '',
    note: entry.note || '',
  };
  state.goals.push(goal);
  saveState(state);
  return goal;
}

export function contributeToGoal(state, id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  goal.saved = Math.max(0, goal.saved + Number(amount));
  saveState(state);
  return true;
}

export function deleteGoal(state, id) {
  const before = state.goals.length;
  state.goals = state.goals.filter((g) => g.id !== id);
  if (state.goals.length !== before) saveState(state);
  return state.goals.length !== before;
}

// ---- Formatting ------------------------------------------------------------

export function money(amount) {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function shortDate(iso) {
  const [, m, d] = iso.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[Number(m) - 1]} ${Number(d)}`;
}

export function goalPct(goal) {
  return goal.target > 0 ? Math.min(100, Math.round((goal.saved / goal.target) * 100)) : 0;
}
