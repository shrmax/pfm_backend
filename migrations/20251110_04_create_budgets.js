exports.up = function(knex) {
  return knex.schema.createTable('budgets', (table) => {
    table.increments('id').primary();
    table.integer('userId').unsigned().notNullable();
    table.string('category', 100).notNullable();
    table.decimal('amount', 14, 2).notNullable();
    table.string('month', 7).notNullable(); // 'YYYY-MM'
    table.foreign('userId').references('users.id').onDelete('CASCADE');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('budgets');
};
