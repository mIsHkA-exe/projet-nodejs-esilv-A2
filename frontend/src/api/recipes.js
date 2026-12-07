import { api } from "./client.js";

export function getRecipes(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, value);
    }
  });
  const qs = query.toString();
  return api.get(qs ? `/recipes?${qs}` : "/recipes");
}

export function getRecipe(id) {
  return api.get(`/recipes/${id}`);
}

export function createRecipe(data) {
  return api.post("/recipes", data);
}

export function updateRecipe(id, data) {
  return api.patch(`/recipes/${id}`, data);
}

export function deleteRecipe(id) {
  return api.delete(`/recipes/${id}`);
}

export function shareRecipe(id, user_id) {
  return api.post(`/recipes/${id}/share`, { user_id });
}

export function unshareRecipe(id, userId) {
  return api.delete(`/recipes/${id}/share/${userId}`);
}

export function searchUsers(q) {
  return api.get(`/recipes/shareable-users?q=${encodeURIComponent(q)}`);
}