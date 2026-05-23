function getHeaders() {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

async function request(method, path, body = null) {
  const res = await fetch(path, {
    method,
    headers: getHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || "Request failed");
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  register: (email, password) =>
    request("POST", "/auth/register", { email, password }),
  login: (email, password) =>
    request("POST", "/auth/login", { email, password }),
  getTodos: () => request("GET", "/todos"),
  createTodo: (title, description) =>
    request("POST", "/todos", { title, description }),
  updateTodo: (id, data) => request("PUT", `/todos/${id}`, data),
  deleteTodo: (id) => request("DELETE", `/todos/${id}`),
};
