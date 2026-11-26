// The app shell: hash routing and event wiring.
// Routes: #/ (Dashboard), #/transactions, #/budgets, #/goals.
// All clicks and submits are handled by delegation on #app, so a re-render
// never leaves a dead button behind. window.__shotReady flips to true once
// a page is on screen, so a screenshot script knows when to capture.

import { HOUSEHOLD_NAME } from './data.js';
import {
  addGoal,
  addTransaction,
  contributeToGoal,
  deleteGoal,
  deleteTransaction,
  loadState,
  resetState,
  saveState,
  setBudget,
  updateTransaction,
} from './state.js';
import { budgetsView, dashboardView, goalsView, missingView, transactionsView } from './views.js';

const app = document.getElementById('app');
let state = loadState();
let filters = { query: '', category: '', type: '' };
let editingId = null;

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  let html;
  let title;
  if (hash === '#/' || hash === '') {
    html = dashboardView(state);
    title = `Dashboard | ${HOUSEHOLD_NAME} Budget`;
  } else if (hash.startsWith('#/transactions')) {
    const editing = editingId ? state.transactions.find((t) => t.id === editingId) || null : null;
    html = transactionsView(state, filters, editing);
    title = `Transactions | ${HOUSEHOLD_NAME} Budget`;
  } else if (hash.startsWith('#/budgets')) {
    html = budgetsView(state);
    title = `Budgets | ${HOUSEHOLD_NAME} Budget`;
  } else if (hash.startsWith('#/goals')) {
    html = goalsView(state);
    title = `Savings goals | ${HOUSEHOLD_NAME} Budget`;
  } else {
    html = missingView();
    title = `Not found | ${HOUSEHOLD_NAME} Budget`;
  }
  document.title = title;
  app.innerHTML = html;
  document.querySelectorAll('.nav-link').forEach((a) => {
    const route = a.getAttribute('href');
    a.classList.toggle('active', hash === route || (route === '#/' && (hash === '#/' || hash === '')));
  });
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function formValues(form) {
  const data = {};
  for (const [key, value] of new FormData(form).entries()) data[key] = value.trim();
  return data;
}

// Clicks are delegated on the whole document: most buttons live inside
// #app, but the footer's reset button sits outside it.
document.addEventListener('click', (event) => {
  const monthLink = event.target.closest('[data-month]');
  if (monthLink) {
    state.month = monthLink.getAttribute('data-month');
    saveState(state);
    editingId = null;
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.getAttribute('data-action');
  const id = button.getAttribute('data-id');
  if (action === 'edit-transaction') {
    editingId = id;
    render();
    const form = document.getElementById('tx-form');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'cancel-edit') {
    editingId = null;
    render();
  } else if (action === 'delete-transaction') {
    const tx = state.transactions.find((t) => t.id === id);
    if (tx && window.confirm(`Delete "${tx.description}" (${tx.amount.toFixed(2)})?`)) {
      deleteTransaction(state, id);
      if (editingId === id) editingId = null;
      render();
    }
  } else if (action === 'clear-filters') {
    filters = { query: '', category: '', type: '' };
    render();
  } else if (action === 'delete-goal') {
    const goal = state.goals.find((g) => g.id === id);
    if (goal && window.confirm(`Remove the goal "${goal.name}"? Its saved amount will be forgotten.`)) {
      deleteGoal(state, id);
      render();
    }
  } else if (action === 'reset-demo') {
    if (window.confirm('Reset everything back to the original sample household? Your edits will be lost.')) {
      state = resetState();
      filters = { query: '', category: '', type: '' };
      editingId = null;
      render();
    }
  }
});

app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'tx-form') {
    const values = formValues(form);
    if (editingId) {
      updateTransaction(state, editingId, values);
      editingId = null;
    } else {
      addTransaction(state, values);
    }
    render();
  } else if (form.id === 'tx-filter') {
    const values = formValues(form);
    filters = { query: values.query || '', category: values.category || '', type: values.type || '' };
    render();
  } else if (form.classList.contains('budget-edit')) {
    const values = formValues(form);
    setBudget(state, form.getAttribute('data-category'), values.limit);
    render();
  } else if (form.classList.contains('contribute')) {
    const values = formValues(form);
    contributeToGoal(state, form.getAttribute('data-goal'), values.amount);
    render();
  } else if (form.id === 'goal-form') {
    const values = formValues(form);
    addGoal(state, values);
    render();
  }
});

window.addEventListener('hashchange', () => {
  editingId = null;
  render();
});

render();
