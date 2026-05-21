import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

async function request(path, options = {}, token = "") {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));
  const [tasks, setTasks] = useState([]);
  const [adminData, setAdminData] = useState({ users: [], tasks: [] });
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState("");
  const [authForm, setAuthForm] = useState({
    name: "Demo User",
    email: "user@example.com",
    password: "password123",
    role: "user"
  });
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    status: "todo",
    priority: "medium"
  });
  const [editingId, setEditingId] = useState("");

  const isAdmin = user?.role === "admin";

  const stats = useMemo(() => {
    const done = tasks.filter((task) => task.status === "done").length;
    const active = tasks.length - done;
    return { total: tasks.length, active, done };
  }, [tasks]);

  function show(text) {
    setMessage(text);
  }

  async function loadTasks() {
    if (!token) return;
    const data = await request("/api/v1/tasks", {}, token);
    setTasks(data.data.tasks);
  }

  async function loadAdminData() {
    if (!token || !isAdmin) return;
    const [usersResult, tasksResult] = await Promise.all([
      request("/api/v1/admin/users", {}, token),
      request("/api/v1/admin/tasks", {}, token)
    ]);
    setAdminData({ users: usersResult.data.users, tasks: tasksResult.data.tasks });
  }

  useEffect(() => {
    loadTasks().catch((error) => show(error.message));
  }, [token]);

  useEffect(() => {
    loadAdminData().catch((error) => show(error.message));
  }, [token, user?.role]);

  async function handleAuth(event) {
    event.preventDefault();
    const path = mode === "login" ? "/api/v1/auth/login" : "/api/v1/auth/register";
    const payload =
      mode === "login"
        ? { email: authForm.email, password: authForm.password }
        : authForm;

    try {
      const data = await request(path, { method: "POST", body: JSON.stringify(payload) });
      setToken(data.data.token);
      setUser(data.data.user);
      localStorage.setItem("token", data.data.token);
      localStorage.setItem("user", JSON.stringify(data.data.user));
      show(data.message);
    } catch (error) {
      show(error.message);
    }
  }

  async function handleTaskSubmit(event) {
    event.preventDefault();
    try {
      const path = editingId ? `/api/v1/tasks/${editingId}` : "/api/v1/tasks";
      const method = editingId ? "PUT" : "POST";
      const data = await request(path, { method, body: JSON.stringify(taskForm) }, token);
      show(data.message);
      setTaskForm({ title: "", description: "", status: "todo", priority: "medium" });
      setEditingId("");
      await loadTasks();
      await loadAdminData();
    } catch (error) {
      show(error.message);
    }
  }

  async function deleteTask(id) {
    try {
      const data = await request(`/api/v1/tasks/${id}`, { method: "DELETE" }, token);
      show(data.message);
      await loadTasks();
      await loadAdminData();
    } catch (error) {
      show(error.message);
    }
  }

  function startEdit(task) {
    setEditingId(task._id);
    setTaskForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: task.priority
    });
  }

  function logout() {
    setToken("");
    setUser(null);
    setTasks([]);
    setAdminData({ users: [], tasks: [] });
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    show("Logged out");
  }

  return (
    <main className="shell">
      <section className="topbar">
        <div>
          <p className="eyebrow">REST API Assignment</p>
          <h1>Task Manager</h1>
        </div>
        <div className="topbar-actions">
          <a href={`${API_URL}/api-docs`} target="_blank" rel="noreferrer">API Docs</a>
          {user && <button onClick={logout}>Logout</button>}
        </div>
      </section>

      {message && <div className="notice">{message}</div>}

      {!user ? (
        <section className="auth-panel">
          <div className="tabs">
            <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Login</button>
            <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Register</button>
          </div>
          <form onSubmit={handleAuth} className="form-grid">
            {mode === "register" && (
              <>
                <label>
                  Name
                  <input value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} />
                </label>
                <label>
                  Role
                  <select value={authForm.role} onChange={(event) => setAuthForm({ ...authForm, role: event.target.value })}>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>
              </>
            )}
            <label>
              Email
              <input type="email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} />
            </label>
            <label>
              Password
              <input type="password" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} />
            </label>
            <button className="primary" type="submit">{mode === "login" ? "Login" : "Create Account"}</button>
          </form>
        </section>
      ) : (
        <>
          <section className="dashboard-header">
            <div>
              <p className="eyebrow">Signed in as {user.role}</p>
              <h2>{user.name}</h2>
              <p>{user.email}</p>
            </div>
            <div className="stats">
              <span><strong>{stats.total}</strong>Total</span>
              <span><strong>{stats.active}</strong>Active</span>
              <span><strong>{stats.done}</strong>Done</span>
            </div>
          </section>

          <section className="workspace">
            <form onSubmit={handleTaskSubmit} className="task-form">
              <h3>{editingId ? "Edit Task" : "Create Task"}</h3>
              <label>
                Title
                <input value={taskForm.title} onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })} required />
              </label>
              <label>
                Description
                <textarea value={taskForm.description} onChange={(event) => setTaskForm({ ...taskForm, description: event.target.value })} />
              </label>
              <div className="two-col">
                <label>
                  Status
                  <select value={taskForm.status} onChange={(event) => setTaskForm({ ...taskForm, status: event.target.value })}>
                    <option value="todo">Todo</option>
                    <option value="in-progress">In progress</option>
                    <option value="done">Done</option>
                  </select>
                </label>
                <label>
                  Priority
                  <select value={taskForm.priority} onChange={(event) => setTaskForm({ ...taskForm, priority: event.target.value })}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>
              </div>
              <button className="primary" type="submit">{editingId ? "Save Changes" : "Add Task"}</button>
              {editingId && <button type="button" onClick={() => setEditingId("")}>Cancel</button>}
            </form>

            <div className="task-list">
              <h3>Tasks</h3>
              {tasks.length === 0 ? (
                <p className="empty">No tasks yet.</p>
              ) : (
                tasks.map((task) => (
                  <article key={task._id} className="task-card">
                    <div>
                      <h4>{task.title}</h4>
                      <p>{task.description || "No description"}</p>
                      <div className="badges">
                        <span>{task.status}</span>
                        <span>{task.priority}</span>
                        {task.owner?.email && <span>{task.owner.email}</span>}
                      </div>
                    </div>
                    <div className="card-actions">
                      <button onClick={() => startEdit(task)}>Edit</button>
                      <button className="danger" onClick={() => deleteTask(task._id)}>Delete</button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>

          {isAdmin && (
            <section className="admin-panel">
              <h3>Admin Overview</h3>
              <div className="admin-grid">
                <div>
                  <h4>Users</h4>
                  {adminData.users.map((item) => (
                    <p key={item._id}>{item.name} - {item.email} ({item.role})</p>
                  ))}
                </div>
                <div>
                  <h4>All Tasks</h4>
                  {adminData.tasks.map((item) => (
                    <p key={item._id}>{item.title} - {item.owner?.email || "unknown"}</p>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
