const LISTS = [
  {
    name: "Courses de la semaine",
    owner: "alice@recettes.test",
    visibility: "shared",
    items: [
      { ingredient: "Farine", quantity: 500, checked: false },
      { ingredient: "Œufs", quantity: 6, checked: true },
      { ingredient: "Lait", quantity: 1000, checked: false },
    ],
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
  const emails = [...new Set(LISTS.flatMap((l) => [l.owner, ...l.sharedWith]))];
  const names = [...new Set(LISTS.flatMap((l) => l.items.map((i) => i.ingredient)))];
  const userIds = await idsBy(queryInterface, "users", "email", emails);
  const ingredientIds = await idsBy(queryInterface, "ingredients", "name", names);

  for (const list of LISTS) {
    const [inserted] = await queryInterface.bulkInsert(
      "shopping_lists",
      [{ user_id: userIds[list.owner], name: list.name, visibility: list.visibility }],
      { returning: ["id"] },
    );

    await queryInterface.bulkInsert(
      "list_items",
      list.items.map((item) => ({
        list_id: inserted.id,
        ingredient_id: ingredientIds[item.ingredient],
        quantity: item.quantity,
        checked: item.checked,
      })),
    );

    if (list.sharedWith.length > 0) {
      await queryInterface.bulkInsert(
        "list_shares",
        list.sharedWith.map((email) => ({ list_id: inserted.id, user_id: userIds[email] })),
      );
    }
  }
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete("shopping_lists", { name: LISTS.map((l) => l.name) });
}
