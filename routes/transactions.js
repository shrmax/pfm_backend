const express = require('express');
const router = express.Router();
const knex = require('../db/knex');
const auth = require('../middleware/auth');

/* POST /api/transactions */
router.post('/', auth, async (req, res) => {
  const { walletId, type, amount, category, date, description } = req.body;
  if (!walletId || !type || !amount || !date) return res.status(400).json({ error: 'walletId, type, amount and date required' });
  if (!['income','expense'].includes(type)) return res.status(400).json({ error: 'type must be income or expense' });

  try {
    const wallet = await knex('wallets').where({ id: walletId, userId: req.user.id }).first();
    if (!wallet) return res.status(404).json({ error: 'Wallet not found' });

    await knex.transaction(async (trx) => {
      const [id] = await trx('transactions').insert({
        walletId, userId: req.user.id, type, amount, category, date, description
      });

      const delta = type === 'income' ? Number(amount) : -Number(amount);
      await trx('wallets').where({ id: walletId }).update({
        balance: knex.raw('balance + ?', [delta])
      });

      const created = await trx('transactions').where({ id }).first();
      res.status(201).json(created);
    });
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.status(500).json({ error: 'Server error' });
  }
});

/* GET /api/transactions */
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { walletId, from, to, category, limit = 100, offset = 0 } = req.query;

    const q = knex('transactions').where({ userId });

    if (walletId) q.andWhere('walletId', Number(walletId));
    if (category) q.andWhere('category', category);
    if (from) q.andWhere('date', '>=', from);
    if (to) q.andWhere('date', '<=', to);

    const rows = await q.orderBy('date', 'desc').limit(Number(limit)).offset(Number(offset));
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* DELETE /api/transactions/:transactionId */
router.delete('/:transactionId', auth, async (req, res) => {
  const txId = Number(req.params.transactionId);
  if (!txId) return res.status(400).json({ error: 'Invalid transactionId' });

  try {
    const tx = await knex('transactions').where({ id: txId, userId: req.user.id }).first();
    if (!tx) return res.status(404).json({ error: 'Transaction not found' });

    await knex.transaction(async (trx) => {
      await trx('transactions').where({ id: txId }).del();
      const delta = tx.type === 'income' ? -Number(tx.amount) : Number(tx.amount);
      await trx('wallets').where({ id: tx.walletId }).update({
        balance: knex.raw('balance + ?', [delta])
      });
      res.json({ message: 'Transaction deleted' });
    });
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.status(500).json({ error: 'Server error' });
  }
});

/* PUT /api/transactions/:transactionId */
router.put('/:transactionId', auth, async (req, res) => {
  const txId = Number(req.params.transactionId);
  if (!txId) return res.status(400).json({ error: 'Invalid transactionId' });

  const { walletId: newWalletId, type: newType, amount: newAmount, category, date, description } = req.body;
  if (newType && !['income','expense'].includes(newType)) return res.status(400).json({ error: 'type must be income or expense' });

  try {
    const oldTx = await knex('transactions').where({ id: txId, userId: req.user.id }).first();
    if (!oldTx) return res.status(404).json({ error: 'Transaction not found' });

    const finalWalletId = newWalletId || oldTx.walletId;
    const wallet = await knex('wallets').where({ id: finalWalletId, userId: req.user.id }).first();
    if (!wallet) return res.status(404).json({ error: 'Wallet not found or not yours' });

    await knex.transaction(async (trx) => {
      const reverseDelta = oldTx.type === 'income' ? -Number(oldTx.amount) : Number(oldTx.amount);
      await trx('wallets').where({ id: oldTx.walletId }).update({
        balance: knex.raw('balance + ?', [reverseDelta])
      });

      const appliedType = newType || oldTx.type;
      const appliedAmount = (newAmount !== undefined && newAmount !== null) ? Number(newAmount) : Number(oldTx.amount);
      const appliedDelta = appliedType === 'income' ? appliedAmount : -appliedAmount;
      await trx('wallets').where({ id: finalWalletId }).update({
        balance: knex.raw('balance + ?', [appliedDelta])
      });

      const payload = {
        walletId: finalWalletId,
        type: appliedType,
        amount: appliedAmount,
        category: category !== undefined ? category : oldTx.category,
        date: date !== undefined ? date : oldTx.date,
        description: description !== undefined ? description : oldTx.description,
        userId: oldTx.userId
      };

      await trx('transactions').where({ id: txId }).update(payload);
      const updated = await trx('transactions').where({ id: txId }).first();
      res.json(updated);
    });
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
