import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class ListShare extends Model {}

ListShare.init(
  {
    list_id: {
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
    tableName: "list_shares",
    underscored: true,
    timestamps: false,
  },
);

export default ListShare;
