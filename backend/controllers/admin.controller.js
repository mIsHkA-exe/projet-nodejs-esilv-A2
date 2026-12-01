import { Op } from "sequelize";
import {
  Ingredient,
  User,
  Recipe,
  ShoppingList,
} from "../models/associations.js";

export async function listUser(req, res) {
  const { page = 1, sort, search, limit = 10 } = req.query;
  const filters = {};
  const otherParams = {};
  if (search) {
    filters.nom = { [Op.iLike]: `%${search}%` };
  }
  if (sort) {
    const direction = sort.startsWith("-") ? "DESC" : "ASC";
    const key = sort.startsWith("-") ? sort.slice(1) : sort;

    if (["nom", "id", "email"].includes(key)) {
      otherParams.order = [[key, direction]];
    }
  }
  if (page <= 0) {
    return res.sendStatus(400);
  }
  otherParams.offset = (page - 1) * limit;
  otherParams.limit = limit;
  const dataChunk = await User.findAll({ where: filters, ...otherParams });
  if (dataChunk) {
    res
      .status(200)
      .json({
        data: dataChunk,
        limit: otherParams.limit,
        total: dataChunk.length,
      });
  }
}

export async function getUser(req, res) {
  const { id } = req.params;
  const user = await User.findByPk(id);
  if (!user) return res.sendStatus(404);
  return res.status(200).json(user);
}

export async function updateRole(req, res) {
  const { role } = req.body;
  const { id } = req.params;
  if (typeof role !== "string" || (role !== "user" && role !== "admin"))
    return res.sendStatus(400);
  const user = await User.findByPk(id);
  if (!user) return res.sendStatus(404);
  if (req.user.id === user.id) return res.sendStatus(409); // On a une erreur conflit car un admin essaye de se modifier lui même
  const leftAdmins = await User.count({ where: { role: "admin" } });
  if (user.role === "admin" && role === "user" && leftAdmins === 1)
    return res.sendStatus(409);
  user.update({ role: role });
  res.status(204).json(user);
}

export async function deleteUser(req, res) {
  const { id } = req.params;
  const user = await User.findByPk(id);
  if (!user) return res.sendStatus(404);
  if (user.id === req.user.id) return res.sendStatus(409);
  const leftAdmins = await User.count({ where: { role: "admin" } });
  if (user.role === "admin" && leftAdmins === 1) return res.sendStatus(409);
  user.destroy();
  res.sendStatus(204);
}

function toCountMap(rows, key) {
  return Object.fromEntries(rows.map((row) => [row[key], Number(row.count)]));
} // La fonction ci-dessus permet de transformé les resultats du count (à la base groupé ) en objet explicite

export async function stats(req, res) {
  const [
    nbUsers,
    usersByRole,
    nbRecipes,
    recipesByVisibility,
    nbIngredients,
    nbShoppingLists,
  ] = await Promise.all([
    User.count(),
    User.count({ group: ["role"] }),
    Recipe.count(),
    Recipe.count({ group: ["visibility"] }),
    Ingredient.count(),
    ShoppingList.count(),
  ]);

  res.json({
    users: { total: nbUsers, byRole: toCountMap(usersByRole, "role") },
    recipes: {
      total: nbRecipes,
      byVisibility: toCountMap(recipesByVisibility, "visibility"),
    },
    ingredients: { total: nbIngredients },
    shoppingLists: { total: nbShoppingLists },
  });
}

