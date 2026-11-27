import connection from "./db.js";
import User from "./user.js";
import Recipe from "./recipe.js";
import Ingredient from "./ingredient.js";
import ShoppingList from "./shoppingList.js";
import ListItem from "./listItem.js";
import RecipeIngredient from "./recipeIngredient.js";
import RecipeShare from "./recipeShare.js";
import ListShare from "./listShare.js";

User.hasMany(Recipe, { foreignKey: "user_id", as: "recipes" });
Recipe.belongsTo(User, { foreignKey: "user_id", as: "author" });

User.hasMany(ShoppingList, { foreignKey: "user_id", as: "shoppingLists" });
ShoppingList.belongsTo(User, { foreignKey: "user_id", as: "owner" });

Recipe.belongsToMany(Ingredient, {
  through: RecipeIngredient,
  foreignKey: "recipe_id",
  otherKey: "ingredient_id",
  as: "ingredients",
});
Ingredient.belongsToMany(Recipe, {
  through: RecipeIngredient,
  foreignKey: "ingredient_id",
  otherKey: "recipe_id",
  as: "recipes",
});
Recipe.hasMany(RecipeIngredient, { foreignKey: "recipe_id", as: "recipeIngredients" });
RecipeIngredient.belongsTo(Recipe, { foreignKey: "recipe_id", as: "recipe" });
RecipeIngredient.belongsTo(Ingredient, { foreignKey: "ingredient_id", as: "ingredient" });

ShoppingList.hasMany(ListItem, { foreignKey: "list_id", as: "items" });
ListItem.belongsTo(ShoppingList, { foreignKey: "list_id", as: "list" });

Ingredient.hasMany(ListItem, { foreignKey: "ingredient_id", as: "listItems" });
ListItem.belongsTo(Ingredient, { foreignKey: "ingredient_id", as: "ingredient" });

Recipe.belongsToMany(User, {
  through: RecipeShare,
  foreignKey: "recipe_id",
  otherKey: "user_id",
  as: "sharedWith",
});
User.belongsToMany(Recipe, {
  through: RecipeShare,
  foreignKey: "user_id",
  otherKey: "recipe_id",
  as: "sharedRecipes",
});

ShoppingList.belongsToMany(User, {
  through: ListShare,
  foreignKey: "list_id",
  otherKey: "user_id",
  as: "sharedWith",
});
User.belongsToMany(ShoppingList, {
  through: ListShare,
  foreignKey: "user_id",
  otherKey: "list_id",
  as: "sharedLists",
});

export {
  connection,
  User,
  Recipe,
  Ingredient,
  ShoppingList,
  ListItem,
  RecipeIngredient,
  RecipeShare,
  ListShare,
};
