function errorMessage(status, data) {
  if (data?.message) return data.message;
  if (data && typeof data === "object") {
    const messages = Object.values(data).flat().filter((m) => typeof m === "string");
    if (messages.length > 0) return messages.join(" ");
  }
  return `Erreur ${status}`;
}

async function request(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");
  const payload = JSON.stringify(body);
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(import.meta.env.VITE_API_URL + path, {
    method,
    headers,
    body: payload,
  });
  const isJson = res.headers.get("Content-Type")?.includes("application/json");
  let data = null;
  if (isJson) {
    data = await res.json();
  }
  if (!res.ok) {
    const err = new Error(errorMessage(res.status, data));
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body }),
  patch: (path, body) => request(path, { method: "PATCH", body }),
  delete: (path) => request(path, { method: "DELETE" }),
};
