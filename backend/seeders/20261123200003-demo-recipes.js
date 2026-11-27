const RECIPES = [
  {
    title: "Crêpes",
    author: "alice@recettes.test",
    instructions: "Mélanger la farine, les œufs et le lait. Laisser reposer 1 h. Cuire à la poêle beurrée.",
    servings: 4,
    visibility: "public",
    ingredients: { Farine: 250, Œufs: 4, Lait: 500, Beurre: 50, Sucre: 30, Sel: 2 },
    sharedWith: [],
  },
  {
    title: "Pâtes à la tomate",
    author: "bob@recettes.test",
    instructions: "Faire revenir l'oignon dans l'huile, ajouter les tomates. Servir sur les pâtes.",
    servings: 2,
    visibility: "private",
    ingredients: { Pâtes: 200, Tomate: 3, "Huile d'olive": 20, Oignon: 1, Sel: 3 },
    sharedWith: [],
  },
  {
    title: "Gâteau au beurre",
    author: "alice@recettes.test",
    instructions: "Mélanger le beurre fondu et le sucre, ajouter les œufs puis la farine. Cuire 30 min à 180 °C.",
    servings: 6,
    visibility: "shared",
    ingredients: { Farine: 200, Sucre: 150, Œufs: 3, Beurre: 120 },
    sharedWith: ["bob@recettes.test"],
  },
];

async function idsBy(queryInterface, table, column, values) {
  const rows = await queryInterface.sequelize.query(
    `SELECT id, ${column} AS key FROM ${table} WHERE ${column} IN (:values)`,
    { replacements: { values }, type: queryInterface.sequelize.QueryTypes.SELECT },
  );
  return Object.fromEntries(rows.map((r) => [r.key, r.id]));
}

export async function up(queryInterface) {
  const emails = [...new Set(RECIPES.flatMap((r) => [r.author, ...r.sharedWith]))];
  const names = [...new Set(RECIPES.flatMap((r) => Object.keys(r.ingredients)))];
  const userIds = await idsBy(queryInterface, "users", "email", emails);
  const ingredientIds = await idsBy(queryInterface, "ingredients", "name", names);

  for (const recipe of RECIPES) {
    const [inserted] = await queryInterface.bulkInsert(
      "recipes",
      [{
        user_id: userIds[recipe.author],
        title: recipe.title,
        instructions: recipe.instructions,
        servings: recipe.servings,
        visibility: recipe.visibility,
      }],
      { returning: ["id"] },
    );

    await queryInterface.bulkInsert(
      "recipe_ingredients",
      Object.entries(recipe.ingredients).map(([name, quantity]) => ({
        recipe_id: inserted.id,
        ingredient_id: ingredientIds[name],
        quantity,
      })),
    );

    if (recipe.sharedWith.length > 0) {
      await queryInterface.bulkInsert(
        "recipe_shares",
        recipe.sharedWith.map((email) => ({ recipe_id: inserted.id, user_id: userIds[email] })),
      );
    }
  }
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete("recipes", { title: RECIPES.map((r) => r.title) });
}
