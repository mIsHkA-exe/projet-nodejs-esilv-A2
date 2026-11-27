export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("list_items", {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    list_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: "shopping_lists", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    ingredient_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: "ingredients", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    quantity: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
    },
    checked: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    created_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.fn("NOW"),
    },
    updated_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.fn("NOW"),
    },
  });
  await queryInterface.addIndex("list_items", ["list_id"]);
  await queryInterface.addIndex("list_items", ["ingredient_id"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("list_items");
}
