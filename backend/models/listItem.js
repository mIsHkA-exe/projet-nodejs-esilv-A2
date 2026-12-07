import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class ListItem extends Model {}

ListItem.init(
  {
    list_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    ingredient_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: { min: 0 },
    },
    checked: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  { sequelize: connection, tableName: "list_items", underscored: true },
);

export default ListItem;
