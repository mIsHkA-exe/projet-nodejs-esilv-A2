import {
  Recipe,
  RecipeShare,
  ShoppingList,
  ListShare,
} from "../models/associations.js";

export default async function canAccess(user, ressource, action = "read") {
  if (action !== "read" && action !== "write") return false;
  if (user.role === "admin") return true;
  if (ressource instanceof Recipe || ressource instanceof ShoppingList) {
    if (ressource.user_id === user.id) return true;
    if (action === "write") return false;
    if (ressource.visibility === "public") return true;
    if (ressource.visibility === "shared") {
      const model = ressource instanceof Recipe ? RecipeShare : ListShare;
      const champ = ressource instanceof Recipe ? "recipe_id" : "list_id";
      const proof = await model.findOne({
        where: { [champ]: ressource.id, user_id: user.id },
      });
      if (!proof) return false;
      return true;
    }
    return false;
  }
  return false;
}
