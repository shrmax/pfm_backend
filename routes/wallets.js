const express = require('express');
const router = express.Router();
const knex = require('../db/knex');
const auth = require('../middleware/auth');

router.post('/', auth, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'name required' });
    const [id] = await knex('wallets').insert({ name, userId: req.user.id, balance: 0.00 });
    const wallet = await knex('wallets').where({ id }).first();
    res.status(201).json(wallet);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const wallets = await knex('wallets').where({ userId: req.user.id }).select('id', 'name', 'balance');
    res.json(wallets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:walletId', auth, async (req, res) => {
  const walletId = Number(req.params.walletId);
  if (!walletId) return res.status(400).json({ error: 'Invalid walletId' });

  try {
    const wallet = await knex('wallets').where({ id: walletId, userId: req.user.id }).first();
    if (!wallet) return res.status(404).json({ error: 'Wallet not found' });

    const tx = await knex('transactions').where({ walletId }).first();
    if (tx) return res.status(400).json({ error: 'Cannot delete wallet with transactions' });

    await knex('wallets').where({ id: walletId }).del();
    res.json({ message: 'Wallet deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
