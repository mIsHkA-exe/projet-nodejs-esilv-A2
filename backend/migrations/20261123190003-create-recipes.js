export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("recipes", {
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
    title: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    instructions: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    servings: {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 1,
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
  await queryInterface.addIndex("recipes", ["user_id"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("recipes");
  await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_recipes_visibility";');
}
