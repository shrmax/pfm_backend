exports.up = function(knex) {
  return knex.schema.createTable('wallets', (table) => {
    table.increments('id').primary();
    table.string('name', 100).notNullable();
    table.integer('userId').unsigned().notNullable();
    table.decimal('balance', 14, 2).notNullable().defaultTo(0);
    table.foreign('userId').references('users.id').onDelete('CASCADE');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTableIfExists('wallets');
};
