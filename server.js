require('dotenv').config();
const express = require('express');
const bodyParser = require('express').json;
const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/wallets', require('./routes/wallets'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/budgets', require('./routes/budgets'));
app.use('/api/report', require('./routes/report'));

app.get('/', (req, res) => res.json({ status: 'ok' }));

app.listen(port, () => console.log(`PFM backend listening on ${port}`));
    