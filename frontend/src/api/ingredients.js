import { api } from "./client.js";

export function getIngredients() {
  return api.get("/ingredients");
}

export function createIngredient(data) {
  return api.post("/ingredients", data);
}

export function updateIngredient(id, data) {
  return api.patch(`/ingredients/${id}`, data);
}

export function deleteIngredient(id) {
  return api.delete(`/ingredients/${id}`);
}