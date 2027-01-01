import { useEffect, useState } from 'react';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const TODOS_URL = `${API_BASE}/api/todos`;

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchTodos() {
    try {
      setError('');
      const res = await fetch(TODOS_URL);
      if (!res.ok) throw new Error(`Failed to fetch todos (${res.status})`);
      const data = await res.json();
      setTodos(data);
    } catch (err) {
      setError(err.message || 'Unable to connect to backend API.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTodos();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      setError('');
      const res = await fetch(TODOS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          completed: false,
        }),
      });
      if (!res.ok) throw new Error('Failed to create task');
      const created = await res.json();
      setTodos((prev) => [created, ...prev]);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(id) {
    try {
      setError('');
      const res = await fetch(`${TODOS_URL}/${id}/toggle`, { method: 'PATCH' });
      if (!res.ok) throw new Error('Failed to update task');
      const updated = await res.json();
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      setError('');
      const res = await fetch(`${TODOS_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete task');
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(todo) {
    setEditingId(todo.id);
    setEditTitle(todo.title);
    setEditDescription(todo.description || '');
  }

  async function handleSaveEdit(todo) {
    if (!editTitle.trim()) return;
    try {
      setError('');
      const res = await fetch(`${TODOS_URL}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim() || null,
          completed: todo.completed,
        }),
      });
      if (!res.ok) throw new Error('Failed to save changes');
      const updated = await res.json();
      setTodos((prev) => prev.map((t) => (t.id === todo.id ? updated : t)));
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredTodos = todos.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const remainingCount = todos.filter((t) => !t.completed).length;

  return (
    <div className="page">
      <div className="card">
        <header className="header">
          <div>
            <h1>TaskFlow</h1>
            <p className="subtitle">
              {remainingCount} {remainingCount === 1 ? 'task' : 'tasks'} remaining
            </p>
          </div>
          <div className="filters" role="tablist" aria-label="Filter tasks">
            {['all', 'active', 'completed'].map((f) => (
              <button
                key={f}
                type="button"
                className={`filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </header>

        <form className="add-form" onSubmit={handleAdd}>
          <input
            type="text"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            required
          />
          <input
            type="text"
            placeholder="Optional description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={1000}
          />
          <button type="submit" className="primary-btn">
            Add Task
          </button>
        </form>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <p className="empty">Loading tasks...</p>
        ) : filteredTodos.length === 0 ? (
          <p className="empty">No tasks to display.</p>
        ) : (
          <ul className="todo-list">
            {filteredTodos.map((todo) => (
              <li key={todo.id} className={`todo-item ${todo.completed ? 'done' : ''}`}>
                {editingId === todo.id ? (
                  <div className="edit-box">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      maxLength={200}
                    />
                    <input
                      type="text"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Description"
                      maxLength={1000}
                    />
                    <div className="actions">
                      <button
                        type="button"
                        className="primary-btn small"
                        onClick={() => handleSaveEdit(todo)}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="ghost-btn small"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <label className="todo-main">
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => handleToggle(todo.id)}
                      />
                      <div>
                        <span className="todo-title">{todo.title}</span>
                        {todo.description && (
                          <p className="todo-desc">{todo.description}</p>
                        )}
                      </div>
                    </label>
                    <div className="actions">
                      <button
                        type="button"
                        className="ghost-btn small"
                        onClick={() => startEdit(todo)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="danger-btn small"
                        onClick={() => handleDelete(todo.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
