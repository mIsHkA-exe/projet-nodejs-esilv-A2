export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("recipe_ingredients", {
    recipe_id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      allowNull: false,
      references: { model: "recipes", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    ingredient_id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      allowNull: false,
      references: { model: "ingredients", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    quantity: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
    },
  });
  await queryInterface.addIndex("recipe_ingredients", ["ingredient_id"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("recipe_ingredients");
}
