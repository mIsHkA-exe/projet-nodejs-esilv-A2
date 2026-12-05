import { api } from "./client.js";

export function getStats() {
  return api.get("/admin/stats");
}

export function listUsers({ page = 1, limit = 10, search = "", sort = "" } = {}) {
  const params = new URLSearchParams({ page, limit });
  if (search) params.set("search", search);
  if (sort) params.set("sort", sort);
  return api.get(`/admin/users?${params}`);
}

export function updateRole(id, role) {
  return api.patch(`/admin/users/${id}/role`, { role });
}

export function deleteUser(id) {
  return api.delete(`/admin/users/${id}`);
}
