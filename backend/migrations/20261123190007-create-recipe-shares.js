export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("recipe_shares", {
    recipe_id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      allowNull: false,
      references: { model: "recipes", key: "id" },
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
  await queryInterface.addIndex("recipe_shares", ["user_id"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("recipe_shares");
}
