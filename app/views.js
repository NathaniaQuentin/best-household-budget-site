// The four pages of the site, built as HTML strings from the state.
// Dashboard, Transactions, Budgets and Goals, each reached by a hash route.
// Every value that comes from the household's own entries is escaped.

import { CATEGORIES, HOUSEHOLD_NAME, MONTH_LABELS, categoryLabel } from './data.js';
import { donutChart, incomeVsSpendingChart } from './charts.js';
import {
  budgetStatus,
  goalsSummary,
  goalPct,
  money,
  monthTotals,
  nextMonth,
  previousMonth,
  shortDate,
  transactionsForMonth,
} from './state.js';

export const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function monthNav(state) {
  const prev = previousMonth(state.month);
  const next = nextMonth(state.month);
  return `<nav class="month-nav" aria-label="Choose a month">
    ${prev ? `<a class="month-btn" href="#/" data-month="${prev}">&larr; ${MONTH_LABELS[prev].split(' ')[0]}</a>` : '<span class="month-btn disabled">&larr; Earlier</span>'}
    <h1>${MONTH_LABELS[state.month]}</h1>
    ${next ? `<a class="month-btn" href="#/" data-month="${next}">${MONTH_LABELS[next].split(' ')[0]} &rarr;</a>` : '<span class="month-btn disabled">Later &rarr;</span>'}
  </nav>`;
}

function categoryOptions(selected) {
  return CATEGORIES.map(
    (c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${c.label}</option>`,
  ).join('');
}

function transactionRow(t, editable) {
  const sign = t.type === 'income' ? '+' : '−';
  const cls = t.type === 'income' ? 'amount in' : 'amount out';
  const controls = editable
    ? `<td class="row-actions">
        <button type="button" class="btn small" data-action="edit-transaction" data-id="${t.id}">Edit</button>
        <button type="button" class="btn small danger" data-action="delete-transaction" data-id="${t.id}">Delete</button>
      </td>`
    : '';
  return `<tr>
    <td class="tx-date">${shortDate(t.date)}</td>
    <td class="tx-desc">${escape(t.description)}</td>
    <td><span class="chip">${categoryLabel(t.category)}</span></td>
    <td class="${cls}">${sign}${money(t.amount)}</td>
    ${controls}
  </tr>`;
}

function insights(state) {
  const totals = monthTotals(state, state.month);
  const budgets = budgetStatus(state, state.month);
  const over = budgets.filter((b) => b.over);
  const worst = budgets.reduce((a, b) => (b.pct > a.pct ? b : a), budgets[0]);
  const goals = goalsSummary(state);
  const lines = [];
  if (over.length > 0) {
    lines.push(
      `<li class="warn">Over budget: ${over.map((b) => `${b.label} by ${money(-b.remaining)}`).join(', ')}. A small cut here keeps the month on track.</li>`,
    );
  } else {
    lines.push('<li class="good">Every category is inside its budget this month. Nicely done.</li>');
  }
  lines.push(
    `<li>${worst.label} is the biggest share of the budget at ${worst.pct}% used (${money(worst.used)} of ${money(worst.limit)}).</li>`,
  );
  lines.push(
    `<li>You kept ${money(totals.left)} of this month's ${money(totals.income)} income — that's ${Math.max(
      0,
      Math.round((totals.left / Math.max(totals.income, 1)) * 100),
    )}% unspent.</li>`,
  );
  lines.push(
    `<li>Savings goals are ${goals.pct}% funded overall (${money(goals.totalSaved)} of ${money(goals.totalTarget)}).</li>`,
  );
  return `<section class="card insights"><h2>What this month is telling you</h2><ul>${lines.join('')}</ul></section>`;
}

// ---- Dashboard --------------------------------------------------------------

export function dashboardView(state) {
  const totals = monthTotals(state, state.month);
  const recent = transactionsForMonth(state, state.month).slice(0, 5);
  const budgets = budgetStatus(state, state.month);
  const tight = budgets
    .filter((b) => b.pct >= 80)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3);
  const goals = goalsSummary(state);
  const topGoals = state.goals.slice(0, 2);

  return `${monthNav(state)}
  <p class="lede">Hello, ${escape(HOUSEHOLD_NAME)} — here is where the money stands, and what is left to enjoy.</p>
  <section class="cards" aria-label="Month summary">
    <div class="stat"><span>Income</span><strong class="in">${money(totals.income)}</strong><small>salary &amp; freelance</small></div>
    <div class="stat"><span>Spent</span><strong class="out">${money(totals.spent)}</strong><small>across ${CATEGORIES.length} categories</small></div>
    <div class="stat"><span>Left to spend</span><strong>${money(totals.left)}</strong><small>${Math.max(0, Math.round((totals.left / Math.max(totals.income, 1)) * 100))}% of income unspent</small></div>
    <div class="stat"><span>Saved towards goals</span><strong>${money(goals.totalSaved)}</strong><small>${goals.pct}% of ${money(goals.totalTarget)} target</small></div>
  </section>
  <div class="grid-two">
    <section class="card"><h2>Where the money went</h2>${donutChart(state, state.month)}</section>
    <section class="card"><h2>Income vs spending</h2>${incomeVsSpendingChart(state)}
      <p class="card-note">Three months side by side. Income has beaten spending every month, which is how the emergency fund keeps growing.</p>
    </section>
  </div>
  ${insights(state)}
  <div class="grid-two">
    <section class="card"><h2>Budgets to watch</h2>
      ${tight.length === 0 ? '<p class="empty-note">No budget is close to its limit.</p>' : `<ul class="budget-mini">${tight
        .map(
          (b) => `<li><span>${b.label}</span>
            <span class="bar"><span style="width:${Math.min(100, b.pct)}%; background:${b.over ? '#b91c1c' : '#0f766e'}"></span></span>
            <b>${b.pct}%</b><small>${money(b.used)} of ${money(b.limit)}</small></li>`,
        )
        .join('')}</ul>`}
      <p><a class="btn" href="#/budgets">See all budgets &rarr;</a></p>
    </section>
    <section class="card"><h2>Recent transactions</h2>
      <table class="tx-table"><tbody>${recent.map((t) => transactionRow(t, false)).join('')}</tbody></table>
      <p><a class="btn" href="#/transactions">All transactions &rarr;</a></p>
    </section>
  </div>
  <section class="card"><h2>Savings goals at a glance</h2>
    <ul class="goal-mini">${topGoals
      .map(
        (g) => `<li><span>${escape(g.name)}</span>
          <span class="bar"><span style="width:${goalPct(g)}%"></span></span>
          <b>${money(g.saved)} of ${money(g.target)}</b></li>`,
      )
      .join('')}</ul>
    <p><a class="btn" href="#/goals">See all goals &rarr;</a></p>
  </section>`;
}

// ---- Transactions -----------------------------------------------------------

export function transactionsView(state, filters, editing) {
  const all = transactionsForMonth(state, state.month);
  const shown = all.filter((t) => {
    if (filters.category && t.category !== filters.category) return false;
    if (filters.type && t.type !== filters.type) return false;
    if (filters.query && !t.description.toLowerCase().includes(filters.query.toLowerCase())) return false;
    return true;
  });
  const totals = shown.reduce(
    (acc, t) => {
      if (t.type === 'income') acc.income += t.amount;
      else acc.spent += t.amount;
      return acc;
    },
    { income: 0, spent: 0 },
  );

  const formTitle = editing ? `Edit: ${escape(editing.description)}` : 'Add a transaction';
  const formValues = editing || { date: `${state.month}-26`, description: '', category: 'food', type: 'expense', amount: '' };

  return `${monthNav(state)}
  <p class="lede">Every dollar in and out, for ${MONTH_LABELS[state.month]}. Add, fix or remove anything — the totals update at once.</p>
  <section class="card form-card"><h2>${formTitle}</h2>
    <form id="tx-form" data-editing="${editing ? editing.id : ''}">
      <label>Date <input type="date" name="date" value="${formValues.date}" required></label>
      <label>Description <input type="text" name="description" value="${escape(formValues.description)}" placeholder="e.g. Weekly groceries" required maxlength="80"></label>
      <label>Category <select name="category">${categoryOptions(formValues.category)}</select></label>
      <label>Type <select name="type">
        <option value="expense"${formValues.type === 'expense' ? ' selected' : ''}>Expense</option>
        <option value="income"${formValues.type === 'income' ? ' selected' : ''}>Income</option>
      </select></label>
      <label>Amount ($) <input type="number" name="amount" value="${formValues.amount}" min="0.01" step="0.01" placeholder="0.00" required></label>
      <span class="form-actions">
        <button class="btn primary" type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
        ${editing ? '<button class="btn" type="button" data-action="cancel-edit">Cancel</button>' : ''}
      </span>
    </form>
  </section>
  <section class="card"><h2>Filter</h2>
    <form id="tx-filter" class="filter-row">
      <label>Search <input type="search" name="query" value="${escape(filters.query)}" placeholder="Search descriptions"></label>
      <label>Category <select name="category">
        <option value="">All categories</option>${categoryOptions(filters.category)}
      </select></label>
      <label>Type <select name="type">
        <option value="">Income &amp; expenses</option>
        <option value="income"${filters.type === 'income' ? ' selected' : ''}>Income only</option>
        <option value="expense"${filters.type === 'expense' ? ' selected' : ''}>Expenses only</option>
      </select></label>
      <button class="btn" type="submit">Apply</button>
      <button class="btn" type="button" data-action="clear-filters">Clear</button>
    </form>
    <p class="filter-summary">Showing ${shown.length} of ${all.length} transactions — income ${money(totals.income)}, spending ${money(totals.spent)}.</p>
    ${shown.length === 0 ? '<p class="empty-note">Nothing matches these filters. Try clearing them.</p>' : `<table class="tx-table">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead>
      <tbody>${shown.map((t) => transactionRow(t, true)).join('')}</tbody>
    </table>`}
  </section>`;
}

// ---- Budgets ----------------------------------------------------------------

export function budgetsView(state) {
  const budgets = budgetStatus(state, state.month);
  const totalLimit = budgets.reduce((s, b) => s + b.limit, 0);
  const totalUsed = budgets.reduce((s, b) => s + b.used, 0);
  const over = budgets.filter((b) => b.over);

  return `${monthNav(state)}
  <p class="lede">Monthly limits for ${MONTH_LABELS[state.month]}. Set a limit that fits real life, then watch the bar — green is comfortable, red means it needs a rethink.</p>
  <section class="cards" aria-label="Budget totals">
    <div class="stat"><span>Total budgeted</span><strong>${money(totalLimit)}</strong><small>across ${CATEGORIES.length} categories</small></div>
    <div class="stat"><span>Total spent</span><strong class="out">${money(totalUsed)}</strong><small>${Math.round((totalUsed / Math.max(totalLimit, 1)) * 100)}% of the plan</small></div>
    <div class="stat"><span>Still in the plan</span><strong>${money(totalLimit - totalUsed)}</strong><small>${over.length === 0 ? 'no category over budget' : `${over.length} categor${over.length === 1 ? 'y' : 'ies'} over budget`}</small></div>
  </section>
  <section class="card"><h2>Category budgets</h2>
    <ul class="budget-list">${budgets
      .map(
        (b) => `<li class="${b.over ? 'over' : ''}">
        <div class="budget-head"><span class="swatch" style="background:${b.color}"></span><b>${b.label}</b>
          <span class="budget-figures">${money(b.used)} of ${money(b.limit)} <em>${b.over ? `over by ${money(-b.remaining)}` : `${money(b.remaining)} left`}</em></span></div>
        <span class="bar big"><span style="width:${Math.min(100, b.pct)}%; background:${b.over ? '#b91c1c' : b.color}"></span></span>
        <form class="budget-edit" data-category="${b.id}">
          <label>Monthly limit ($) <input type="number" name="limit" value="${b.limit}" min="0" step="1" required></label>
          <button class="btn small" type="submit">Save limit</button>
        </form>
      </li>`,
      )
      .join('')}</ul>
    <p class="card-note">Limits are monthly and carry over to every month you view. Changing one updates the dashboard at once.</p>
  </section>
  <section class="card"><h2>How to set a good limit</h2>
    <p>Start from last month's real spending, not from a wish. Housing and utilities barely move, so fix those first; food and transport are where small weekly choices add up. If a category keeps going over, raise the limit honestly and trim somewhere easier — a budget that lies to you gets ignored.</p>
  </section>`;
}

// ---- Goals ------------------------------------------------------------------

export function goalsView(state) {
  const summary = goalsSummary(state);
  return `<h1>Savings goals</h1>
  <p class="lede">Four things the household is saving for. Every contribution moves a bar — small, steady amounts beat grand promises.</p>
  <section class="cards" aria-label="Goals totals">
    <div class="stat"><span>Saved so far</span><strong>${money(summary.totalSaved)}</strong><small>across ${state.goals.length} goals</small></div>
    <div class="stat"><span>Target total</span><strong>${money(summary.totalTarget)}</strong><small>${money(summary.totalTarget - summary.totalSaved)} still to go</small></div>
    <div class="stat"><span>Overall progress</span><strong>${summary.pct}%</strong><small>funded</small></div>
  </section>
  <section class="goal-grid">${state.goals
    .map(
      (g) => `<article class="card goal-card">
      <h2>${escape(g.name)}</h2>
      <p class="goal-note">${escape(g.note)}</p>
      <p class="goal-figures"><strong>${money(g.saved)}</strong> of ${money(g.target)} <span>· ${goalPct(g)}%</span></p>
      <span class="bar big"><span style="width:${goalPct(g)}%"></span></span>
      <p class="goal-deadline">${g.deadline ? `Target date: ${g.deadline}` : 'No target date set'} · ${money(Math.max(0, g.target - g.saved))} to go</p>
      <form class="contribute" data-goal="${g.id}">
        <label>Add to this goal ($) <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
        <button class="btn primary small" type="submit">Add money</button>
      </form>
      <button class="btn small danger" type="button" data-action="delete-goal" data-id="${g.id}">Remove goal</button>
    </article>`,
    )
    .join('')}</section>
  <section class="card form-card"><h2>Start a new goal</h2>
    <form id="goal-form">
      <label>Goal name <input type="text" name="name" placeholder="e.g. New bikes for the kids" required maxlength="60"></label>
      <label>Target amount ($) <input type="number" name="target" min="1" step="1" placeholder="500" required></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0"></label>
      <label>Target date <input type="date" name="deadline"></label>
      <label>Why this goal <input type="text" name="note" placeholder="A sentence about what it is for" maxlength="120"></label>
      <button class="btn primary" type="submit">Add goal</button>
    </form>
  </section>`;
}

export function missingView() {
  return `<h1>Page not found</h1>
  <p class="lede">There is no page at this address. The household budget lives on four pages — try one of these:</p>
  <p><a class="btn" href="#/">Dashboard</a> <a class="btn" href="#/transactions">Transactions</a> <a class="btn" href="#/budgets">Budgets</a> <a class="btn" href="#/goals">Goals</a></p>`;
}
