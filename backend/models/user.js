import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import bcryptjs from "bcryptjs";

const SALT_ROUNDS = 10;

class User extends Model {}

User.init(
  {
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
      validate: { isEmail: true },
    },
    passwd: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    nom: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    prenom: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    role: {
      type: DataTypes.ENUM("user", "admin"),
      allowNull: false,
      defaultValue: "user",
    },
  },
  {
    sequelize: connection,
    tableName: "users",
    underscored: true,
    defaultScope: { attributes: { exclude: ["passwd"] } },
    scopes: { withPasswd: { attributes: { include: ["passwd"] } } },
  },
);

async function hashPasswd(user) {
  user.passwd = await bcryptjs.hash(user.passwd, SALT_ROUNDS);
}

User.addHook("beforeCreate", hashPasswd);
User.addHook("beforeUpdate", async (user) => {
  if (user.changed("passwd")) await hashPasswd(user);
});

export default User;
