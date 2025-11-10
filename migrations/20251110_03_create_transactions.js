exports.up = function(knex) {
  return knex.schema.createTable('transactions', (table) => {
    table.increments('id').primary();
    table.integer('walletId').unsigned().notNullable();
    table.enu('type', ['income', 'expense']).notNullable();
    table.decimal('amount', 14, 2).notNullable();
    table.string('category', 100);
    table.date('date').notNullable();
    table.text('description');
    table.integer('userId').unsigned().notNullable();
    table.foreign('walletId').references('wallets.id').onDelete('RESTRICT');
    table.foreign('userId').references('users.id').onDelete('CASCADE');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('transactions');
};
