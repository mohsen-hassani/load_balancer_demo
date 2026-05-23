import { useState } from "react";

export default function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);

  function saveEdit() {
    if (draft.trim() && draft !== todo.title) {
      onEdit(todo.id, draft.trim());
    }
    setEditing(false);
  }

  return (
    <li
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 0",
        borderBottom: "1px solid #eee",
      }}
    >
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id, todo.completed)}
      />
      {editing ? (
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={saveEdit}
          onKeyDown={(e) => e.key === "Enter" && saveEdit()}
          autoFocus
          style={{ flex: 1, padding: 4 }}
        />
      ) : (
        <span
          style={{
            flex: 1,
            textDecoration: todo.completed ? "line-through" : "none",
            color: todo.completed ? "#aaa" : "inherit",
            cursor: "pointer",
          }}
          onClick={() => setEditing(true)}
        >
          {todo.title}
        </span>
      )}
      <button onClick={() => onDelete(todo.id)} style={{ color: "red" }}>
        Delete
      </button>
    </li>
  );
}
