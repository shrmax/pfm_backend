const express = require('express');
const router = express.Router();
const knex = require('../db/knex');
const auth = require('../middleware/auth');

router.post('/', auth, async (req, res) => {
  try {
    const { category, amount, month } = req.body;
    if (!category || amount === undefined || !month) return res.status(400).json({ error: 'category, amount and month required' });

    const exists = await knex('budgets').where({ userId: req.user.id, category, month }).first();
    if (exists) {
      await knex('budgets').where({ id: exists.id }).update({ amount });
      const updated = await knex('budgets').where({ id: exists.id }).first();
      return res.json(updated);
    } else {
      const [id] = await knex('budgets').insert({ userId: req.user.id, category, amount, month });
      const budget = await knex('budgets').where({ id }).first();
      return res.status(201).json(budget);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const month = req.query.month || (new Date()).toISOString().slice(0,7);
    const budgets = await knex('budgets').where({ userId: req.user.id, month }).select('id','category','amount','month');
    res.json(budgets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
