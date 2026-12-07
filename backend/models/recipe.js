import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class Recipe extends Model {}

Recipe.init(
  {
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: true },
    },
    instructions: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    servings: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: { isInt: true, min: 1 },
    },
    visibility: {
      type: DataTypes.ENUM("private", "public", "shared"),
      allowNull: false,
      defaultValue: "private",
    },
  },
  { sequelize: connection, tableName: "recipes", underscored: true },
);

export default Recipe;
