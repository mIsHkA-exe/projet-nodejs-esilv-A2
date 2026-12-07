import bcryptjs from "bcryptjs";

const DEMO_PASSWORD = "Password123!";
const EMAILS = ["admin@recettes.test", "alice@recettes.test", "bob@recettes.test"];

export async function up(queryInterface) {
  const passwd = await bcryptjs.hash(DEMO_PASSWORD, 10);

  await queryInterface.bulkInsert("users", [
    { email: EMAILS[0], passwd, nom: "Admin", prenom: null, role: "admin" },
    { email: EMAILS[1], passwd, nom: "Martin", prenom: "Alice", role: "user" },
    { email: EMAILS[2], passwd, nom: "Durand", prenom: "Bob", role: "user" },
  ]);
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete("users", { email: EMAILS });
}
