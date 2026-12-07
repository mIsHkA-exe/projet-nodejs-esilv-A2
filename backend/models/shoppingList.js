import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class ShoppingList extends Model {}

ShoppingList.init(
  {
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: true },
    },
    visibility: {
      type: DataTypes.ENUM("private", "public", "shared"),
      allowNull: false,
      defaultValue: "private",
    },
  },
  { sequelize: connection, tableName: "shopping_lists", underscored: true },
);

export default ShoppingList;
