import {ListItem, RecipeIngredient} from "../models/associations.js";

export async function addToList(listId, lignes, transaction) {
    for (const ligne of lignes) {
        const [item, created]= await ListItem.findOrCreate({
            where: {list_id: listId, ingredient_id: ligne.ingredient_id},
            defaults: {quantity: ligne.quantity},
            transaction
        });
        if (!created) {
            await item.increment("quantity", {by: ligne.quantity, transaction});
        }
    }
}

export async function ingredientsOfRecipes(recipeIds) {
    const rows= await RecipeIngredient.findAll({where: {recipe_id: recipeIds}});
    const total= {};
    for (const row of rows) {
        total[row.ingredient_id]= (total[row.ingredient_id] ?? 0) + Number(row.quantity);
    }
    return Object.entries(total).map(([ingredient_id, quantity]) => ({ingredient_id: Number(ingredient_id), quantity}));
}
