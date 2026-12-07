export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("list_shares", {
    list_id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      allowNull: false,
      references: { model: "shopping_lists", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    user_id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
  });
  await queryInterface.addIndex("list_shares", ["user_id"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("list_shares");
}
