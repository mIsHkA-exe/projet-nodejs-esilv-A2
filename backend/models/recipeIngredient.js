import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class RecipeIngredient extends Model {}

RecipeIngredient.init(
  {
    recipe_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },
    ingredient_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },
    quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: { min: 0 },
    },
  },
  {
    sequelize: connection,
    tableName: "recipe_ingredients",
    underscored: true,
    timestamps: false,
  },
);

export default RecipeIngredient;
