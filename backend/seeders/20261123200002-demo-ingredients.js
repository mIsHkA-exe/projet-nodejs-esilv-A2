const INGREDIENTS = [
  { name: "Farine", unit: "g" },
  { name: "Sucre", unit: "g" },
  { name: "Œufs", unit: "pièce" },
  { name: "Lait", unit: "ml" },
  { name: "Beurre", unit: "g" },
  { name: "Sel", unit: "g" },
  { name: "Tomate", unit: "pièce" },
  { name: "Pâtes", unit: "g" },
  { name: "Huile d'olive", unit: "ml" },
  { name: "Oignon", unit: "pièce" },
];

export async function up(queryInterface) {
  await queryInterface.bulkInsert("ingredients", INGREDIENTS);
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete("ingredients", {
    name: INGREDIENTS.map((i) => i.name),
  });
}
