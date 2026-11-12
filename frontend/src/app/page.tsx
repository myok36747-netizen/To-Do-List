"use client";

import { useEffect, useState } from "react";
import "./globals.css";

interface Task {
  id: string;
  title: string;
  description: string | null;
  isCompleted: boolean;
  createdAt: string;
}

const API = process.env.NEXT_PUBLIC_API_URL;

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // GET ALL TASKS
  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API}/tasks`);
      if (!res.ok) throw new Error("Failed to fetch tasks");

      const data = await res.json();
      setTasks(data);
    } catch (error) {
      console.error(error);
      alert("Cannot connect to backend!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // CREATE / UPDATE TASK
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) return;

    const url = editingId ? `${API}/tasks/${editingId}` : `${API}/tasks`;

    try {
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
        }),
      });

      if (!res.ok) throw new Error("Request failed");

      setTitle("");
      setDescription("");
      setEditingId(null);

      fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Something went wrong!");
    }
  };

  // COMPLETE TASK
  const toggleTask = async (task: Task) => {
    await fetch(`${API}/tasks/${task.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        isCompleted: !task.isCompleted,
      }),
    });

    fetchTasks();
  };

  // EDIT TASK
  const editTask = (task: Task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description || "");
  };

  // DELETE TASK
  const deleteTask = async (id: string) => {
    if (!confirm("Are you sure you want to delete this task?")) {
      return;
    }

    await fetch(`${API}/tasks/${id}`, {
      method: "DELETE",
    });

    fetchTasks();
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "completed") return task.isCompleted;
    if (filter === "pending") return !task.isCompleted;
    return true;
  });

  const completed = tasks.filter((task) => task.isCompleted).length;

  return (
    <main className="container">
      <header className="header">
        <h1>TaskFlow.</h1>
        <p>Organize your work. Simplify your life.</p>
      </header>

      <section className="stats">
        <div className="stat-card">
          <span>Total Tasks</span>
          <h2>{tasks.length}</h2>
        </div>

        <div className="stat-card">
          <span>Completed</span>
          <h2>{completed}</h2>
        </div>

        <div className="stat-card">
          <span>Pending</span>
          <h2>{tasks.length - completed}</h2>
        </div>
      </section>

      <section className="form-section">
        <h2>{editingId ? "Edit Task" : "Create New Task"}</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="form-actions">
            <button type="submit" className="primary-btn">
              {editingId ? "Update Task" : "+ Add Task"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setEditingId(null);
                  setTitle("");
                  setDescription("");
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="tasks-section">
        <div className="tasks-header">
          <h2>My Tasks</h2>

          <div className="filters">
            {["all", "pending", "completed"].map((item) => (
              <button
                key={item}
                className={filter === item ? "active" : ""}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p>Loading tasks...</p>
        ) : filteredTasks.length === 0 ? (
          <div className="empty-state">
            <h3>No tasks found</h3>
            <p>Create a task to get started!</p>
          </div>
        ) : (
          <div className="task-list">
            {filteredTasks.map((task) => (
              <div className="task-card" key={task.id}>
                <input
                  type="checkbox"
                  checked={task.isCompleted}
                  onChange={() => toggleTask(task)}
                />

                <div className="task-content">
                  <h3 className={task.isCompleted ? "completed" : ""}>
                    {task.title}
                  </h3>

                  <p>{task.description}</p>

                  <small>{new Date(task.createdAt).toLocaleDateString()}</small>
                </div>

                <div className="task-actions">
                  <button onClick={() => editTask(task)}>Edit</button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(task.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
