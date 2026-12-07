import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class RecipeShare extends Model {}

RecipeShare.init(
  {
    recipe_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },
  },
  {
    sequelize: connection,
    tableName: "recipe_shares",
    underscored: true,
    timestamps: false,
  },
);

export default RecipeShare;
