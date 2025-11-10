const bcrypt = require('bcryptjs');

exports.seed = async function(knex) {
  // Deletes ALL existing entries (in right order)
  await knex('transactions').del();
  await knex('budgets').del();
  await knex('wallets').del();
  await knex('users').del();

  // Insert a sample user (password: 'StrongPass123')
  const passwordHash = await bcrypt.hash('StrongPass123', 10);
  const [userId] = await knex('users').insert({
    email: 'alice@example.com',
    passwordHash
  });

  // Insert wallets
  const [hdfcId] = await knex('wallets').insert({
    name: 'HDFC Bank',
    userId,
    balance: 0.00
  });

  const [cashId] = await knex('wallets').insert({
    name: 'Cash',
    userId,
    balance: 0.00
  });

  // Insert transactions (wallet balances are not auto-updated in DB by seeds)
  await knex('transactions').insert([
    {
      walletId: hdfcId,
      userId,
      type: 'income',
      amount: 3000.00,
      category: 'Salary',
      date: '2025-11-01',
      description: 'Monthly salary'
    },
    {
      walletId: hdfcId,
      userId,
      type: 'income',
      amount: 500.00,
      category: 'Freelance',
      date: '2025-11-05',
      description: 'Side gig'
    },
    {
      walletId: cashId,
      userId,
      type: 'expense',
      amount: 400.00,
      category: 'Food',
      date: '2025-11-03',
      description: 'Groceries'
    },
    {
      walletId: hdfcId,
      userId,
      type: 'expense',
      amount: 200.00,
      category: 'Utilities',
      date: '2025-11-04',
      description: 'Electricity'
    },
    {
      walletId: hdfcId,
      userId,
      type: 'expense',
      amount: 300.00,
      category: 'Shopping',
      date: '2025-11-06',
      description: 'Clothes'
    }
  ]);

  // Budgets
  await knex('budgets').insert([
    { userId, category: 'Food', amount: 1000.00, month: '2025-11' },
    { userId, category: 'Shopping', amount: 1500.00, month: '2025-11' }
  ]);
};
