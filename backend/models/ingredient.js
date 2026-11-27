import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class Ingredient extends Model {}

Ingredient.init(
  {
    name: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
      validate: { notEmpty: true },
    },
    unit: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  { sequelize: connection, tableName: "ingredients", underscored: true },
);

export default Ingredient;
