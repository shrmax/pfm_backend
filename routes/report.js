const express = require('express');
const router = express.Router();
const knex = require('../db/knex');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const month = req.query.month || (new Date()).toISOString().slice(0,7);
    const userId = req.user.id;

    const row = await knex('transactions')
      .whereRaw("userId = ? AND DATE_FORMAT(date, '%Y-%m') = ?", [userId, month])
      .select(
        knex.raw("COALESCE(SUM(CASE WHEN type='income' THEN amount END), 0) as totalIncome"),
        knex.raw("COALESCE(SUM(CASE WHEN type='expense' THEN amount END), 0) as totalExpenses")
      )
      .first();

    const totalIncome = Number(row.totalIncome || 0);
    const totalExpenses = Number(row.totalExpenses || 0);
    const netSavings = Number((totalIncome - totalExpenses).toFixed(2));

    res.json({ month, totalIncome, totalExpenses, netSavings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
