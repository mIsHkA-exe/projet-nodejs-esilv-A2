export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("shopping_lists", {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    user_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    name: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    visibility: {
      type: Sequelize.ENUM("private", "public", "shared"),
      allowNull: false,
      defaultValue: "private",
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
  await queryInterface.addIndex("shopping_lists", ["user_id"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("shopping_lists");
  await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_shopping_lists_visibility";');
}
