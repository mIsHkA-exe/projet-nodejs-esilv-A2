export async function up(queryInterface) {
  await queryInterface.addIndex("list_items", ["list_id", "ingredient_id"], {
    unique: true,
    name: "list_items_list_id_ingredient_id_unique",
  });
}

export async function down(queryInterface) {
  await queryInterface.removeIndex("list_items", "list_items_list_id_ingredient_id_unique");
}
