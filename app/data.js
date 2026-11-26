// Seed data for the Andara household budget planner.
// Everything here is fictional sample content written for this site: a
// three-month household ledger (September to November 2026), monthly
// category budgets, and savings goals. On first visit the app copies this
// seed into localStorage; after that the household's own edits rule.

export const HOUSEHOLD_NAME = 'Andara Household';
export const DEFAULT_MONTH = '2026-11';
export const MONTHS = ['2026-09', '2026-10', '2026-11'];

export const MONTH_LABELS = {
  '2026-09': 'September 2026',
  '2026-10': 'October 2026',
  '2026-11': 'November 2026',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#0f766e' },
  { id: 'food', label: 'Food & Groceries', color: '#ea580c' },
  { id: 'transport', label: 'Transport', color: '#2563eb' },
  { id: 'utilities', label: 'Utilities', color: '#7c3aed' },
  { id: 'entertainment', label: 'Entertainment', color: '#db2777' },
  { id: 'health', label: 'Health', color: '#059669' },
  { id: 'savings', label: 'Savings', color: '#b45309' },
  { id: 'other', label: 'Other', color: '#64748b' },
];

export function categoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : 'Other';
}

export function categoryColor(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.color : '#64748b';
}

// Monthly spending limits per category, in dollars.
export const SEED_BUDGETS = {
  housing: 1450,
  food: 750,
  transport: 220,
  utilities: 260,
  entertainment: 120,
  health: 150,
  savings: 400,
  other: 150,
};

// Savings goals: what the household is working towards.
export const SEED_GOALS = [
  {
    id: 'goal-emergency',
    name: 'Emergency fund',
    target: 6000,
    saved: 3850,
    deadline: '2027-06-30',
    note: 'Six months of essential bills, kept in a separate savings account.',
  },
  {
    id: 'goal-holiday',
    name: 'Family holiday in Bali',
    target: 2400,
    saved: 950,
    deadline: '2027-07-15',
    note: 'Flights and a week by the beach for the four of us.',
  },
  {
    id: 'goal-washer',
    name: 'New washing machine',
    target: 900,
    saved: 620,
    deadline: '2027-01-31',
    note: 'The old one leaks; replacing it before the rainy season.',
  },
  {
    id: 'goal-education',
    name: "Kids' education fund",
    target: 3000,
    saved: 1150,
    deadline: '2027-12-31',
    note: 'School fees and books for next year, topped up monthly.',
  },
];

// The household ledger. type is 'income' or 'expense'; amount is in dollars.
export const SEED_TRANSACTIONS = [
  // ---- September 2026 ----
  { id: 't-sep-01', date: '2026-09-01', description: 'Monthly salary — Andara', category: 'other', type: 'income', amount: 4800 },
  { id: 't-sep-02', date: '2026-09-02', description: 'Rent — Maple Court apartment', category: 'housing', type: 'expense', amount: 1450 },
  { id: 't-sep-03', date: '2026-09-05', description: 'Weekly groceries — FreshMart', category: 'food', type: 'expense', amount: 168.4 },
  { id: 't-sep-04', date: '2026-09-06', description: 'Electricity bill', category: 'utilities', type: 'expense', amount: 112.6 },
  { id: 't-sep-05', date: '2026-09-08', description: 'Metro card top-up', category: 'transport', type: 'expense', amount: 60 },
  { id: 't-sep-06', date: '2026-09-12', description: 'Weekly groceries — FreshMart', category: 'food', type: 'expense', amount: 181.25 },
  { id: 't-sep-07', date: '2026-09-14', description: 'Internet bill', category: 'utilities', type: 'expense', amount: 64.99 },
  { id: 't-sep-08', date: '2026-09-16', description: 'Fuel — Shell station', category: 'transport', type: 'expense', amount: 48.5 },
  { id: 't-sep-09', date: '2026-09-19', description: 'Weekly groceries — FreshMart', category: 'food', type: 'expense', amount: 159.8 },
  { id: 't-sep-10', date: '2026-09-20', description: 'Movie night — family of four', category: 'entertainment', type: 'expense', amount: 52 },
  { id: 't-sep-11', date: '2026-09-22', description: 'Dentist check-up — Rani', category: 'health', type: 'expense', amount: 68 },
  { id: 't-sep-12', date: '2026-09-24', description: 'Water bill', category: 'utilities', type: 'expense', amount: 38.4 },
  { id: 't-sep-13', date: '2026-09-26', description: 'Weekly groceries — FreshMart', category: 'food', type: 'expense', amount: 145.6 },
  { id: 't-sep-14', date: '2026-09-27', description: 'Birthday present for Grandma', category: 'other', type: 'expense', amount: 42 },
  { id: 't-sep-15', date: '2026-09-28', description: 'Transfer to emergency fund', category: 'savings', type: 'expense', amount: 400 },
  { id: 't-sep-16', date: '2026-09-29', description: 'Streaming subscriptions', category: 'entertainment', type: 'expense', amount: 24.98 },

  // ---- October 2026 ----
  { id: 't-oct-01', date: '2026-10-01', description: 'Monthly salary — Andara', category: 'other', type: 'income', amount: 4800 },
  { id: 't-oct-02', date: '2026-10-02', description: 'Rent — Maple Court apartment', category: 'housing', type: 'expense', amount: 1450 },
  { id: 't-oct-03', date: '2026-10-03', description: 'Weekly groceries — FreshMart', category: 'food', type: 'expense', amount: 174.9 },
  { id: 't-oct-04', date: '2026-10-05', description: 'Freelance design — logo project', category: 'other', type: 'income', amount: 420 },
  { id: 't-oct-05', date: '2026-10-07', description: 'Electricity bill', category: 'utilities', type: 'expense', amount: 121.35 },
  { id: 't-oct-06', date: '2026-10-09', description: 'Bus & metro pass', category: 'transport', type: 'expense', amount: 96 },
  { id: 't-oct-07', date: '2026-10-10', description: 'Weekly groceries — FreshMart', category: 'food', type: 'expense', amount: 189.3 },
  { id: 't-oct-08', date: '2026-10-12', description: 'Gym membership — both of us', category: 'health', type: 'expense', amount: 45 },
  { id: 't-oct-09', date: '2026-10-14', description: 'Fuel — Shell station', category: 'transport', type: 'expense', amount: 55.2 },
  { id: 't-oct-10', date: '2026-10-15', description: 'Internet bill', category: 'utilities', type: 'expense', amount: 64.99 },
  { id: 't-oct-11', date: '2026-10-17', description: 'Weekly groceries — FreshMart', category: 'food', type: 'expense', amount: 166.45 },
  { id: 't-oct-12', date: '2026-10-18', description: 'Concert tickets — jazz night', category: 'entertainment', type: 'expense', amount: 72 },
  { id: 't-oct-13', date: '2026-10-21', description: 'Pharmacy — vitamins & cold medicine', category: 'health', type: 'expense', amount: 34.6 },
  { id: 't-oct-14', date: '2026-10-23', description: 'Water bill', category: 'utilities', type: 'expense', amount: 41.75 },
  { id: 't-oct-15', date: '2026-10-24', description: 'Weekly groceries — FreshMart', category: 'food', type: 'expense', amount: 159.2 },
  { id: 't-oct-16', date: '2026-10-25', description: 'Kids’ school supplies', category: 'other', type: 'expense', amount: 61.5 },
  { id: 't-oct-17', date: '2026-10-27', description: 'Streaming subscriptions', category: 'entertainment', type: 'expense', amount: 24.98 },
  { id: 't-oct-18', date: '2026-10-28', description: 'Transfer to emergency fund', category: 'savings', type: 'expense', amount: 400 },

  // ---- November 2026 ----
  { id: 't-nov-01', date: '2026-11-01', description: 'Monthly salary — Andara', category: 'other', type: 'income', amount: 4800 },
  { id: 't-nov-02', date: '2026-11-02', description: 'Rent — Maple Court apartment', category: 'housing', type: 'expense', amount: 1450 },
  { id: 't-nov-03', date: '2026-11-03', description: 'Weekly groceries — FreshMart', category: 'food', type: 'expense', amount: 186.4 },
  { id: 't-nov-04', date: '2026-11-04', description: 'Bus & metro pass', category: 'transport', type: 'expense', amount: 96 },
  { id: 't-nov-05', date: '2026-11-06', description: 'Electricity bill', category: 'utilities', type: 'expense', amount: 118.2 },
  { id: 't-nov-06', date: '2026-11-07', description: 'Family dinner out — Sari’s birthday', category: 'food', type: 'expense', amount: 74.5 },
  { id: 't-nov-07', date: '2026-11-09', description: 'Cinema night — family of four', category: 'entertainment', type: 'expense', amount: 38 },
  { id: 't-nov-08', date: '2026-11-10', description: 'Weekly groceries — FreshMart', category: 'food', type: 'expense', amount: 172.9 },
  { id: 't-nov-09', date: '2026-11-12', description: 'Gym membership — both of us', category: 'health', type: 'expense', amount: 45 },
  { id: 't-nov-10', date: '2026-11-13', description: 'Fuel — Shell station', category: 'transport', type: 'expense', amount: 52.3 },
  { id: 't-nov-11', date: '2026-11-14', description: 'Freelance design — brochure project', category: 'other', type: 'income', amount: 650 },
  { id: 't-nov-12', date: '2026-11-15', description: 'Internet bill', category: 'utilities', type: 'expense', amount: 64.99 },
  { id: 't-nov-13', date: '2026-11-17', description: 'Weekly groceries — FreshMart', category: 'food', type: 'expense', amount: 198.75 },
  { id: 't-nov-14', date: '2026-11-18', description: 'Pharmacy — vitamins & cold medicine', category: 'health', type: 'expense', amount: 36.8 },
  { id: 't-nov-15', date: '2026-11-20', description: 'Kids’ school supplies', category: 'other', type: 'expense', amount: 58.4 },
  { id: 't-nov-16', date: '2026-11-21', description: 'Streaming subscriptions', category: 'entertainment', type: 'expense', amount: 24.98 },
  { id: 't-nov-17', date: '2026-11-22', description: 'Water bill', category: 'utilities', type: 'expense', amount: 42.1 },
  { id: 't-nov-18', date: '2026-11-24', description: 'Weekly groceries — FreshMart', category: 'food', type: 'expense', amount: 164.2 },
  { id: 't-nov-19', date: '2026-11-25', description: 'Birthday gift for Uncle Budi', category: 'other', type: 'expense', amount: 45 },
  { id: 't-nov-20', date: '2026-11-26', description: 'Transfer to emergency fund', category: 'savings', type: 'expense', amount: 400 },
];
