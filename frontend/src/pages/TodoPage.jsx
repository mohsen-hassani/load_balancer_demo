import { useState, useEffect } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import TodoItem from "../components/TodoItem";

export default function TodoPage() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const { logout } = useAuth();

  useEffect(() => {
    api.getTodos().then(setTodos).catch((e) => setError(e.message));
  }, []);

  async function addTodo(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const newTodo = await api.createTodo(title.trim());
      setTodos([newTodo, ...todos]);
      setTitle("");
    } catch (e) {
      setError(e.message);
    }
  }

  async function toggleTodo(id, completed) {
    try {
      const updated = await api.updateTodo(id, { completed: !completed });
      setTodos(todos.map((t) => (t.id === id ? updated : t)));
    } catch (e) {
      setError(e.message);
    }
  }

  async function deleteTodo(id) {
    try {
      await api.deleteTodo(id);
      setTodos(todos.filter((t) => t.id !== id));
    } catch (e) {
      setError(e.message);
    }
  }

  async function editTodo(id, newTitle) {
    try {
      const updated = await api.updateTodo(id, { title: newTitle });
      setTodos(todos.map((t) => (t.id === id ? updated : t)));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>My Todos</h2>
        <button onClick={logout}>Logout</button>
      </div>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={addTodo} style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New todo..."
          style={{ flex: 1, padding: 8 }}
        />
        <button type="submit">Add</button>
      </form>
      {todos.length === 0 ? (
        <p style={{ color: "#aaa" }}>No todos yet. Add one above.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
              onEdit={editTodo}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
