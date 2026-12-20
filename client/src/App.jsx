
import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:5000/api/tasks'

function TaskList({ loading, visibleTasks, toggleTask, isOverdue, editTask, deleteTask }) {
  return (
    <div className="task-list">
      {loading ? (
        <p className="empty">Loading tasks...</p>
      ) : visibleTasks.length === 0 ? (
        <p className="empty">No tasks found. Add a new task!</p>
      ) : (
        visibleTasks.map(task => (
          <div className="task-item" key={task._id}>
            <div className="task-main">
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => toggleTask(task)}
              />

              <div className="task-info">
                <h3 className={task.done ? 'task-done' : ''}>
                  {task.title}
                </h3>

                {task.description && <p>{task.description}</p>}

                <small>
                  Due: {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString()
                    : 'Not set'}
                </small>
              </div>
            </div>

            <div className="task-actions">
              <span className={`priority ${task.priority.toLowerCase()}`}>
                {task.priority}
              </span>

              {isOverdue(task) && (
                <span className="overdue">Overdue</span>
              )}

              <button className="edit-btn" onClick={() => editTask(task)}>
                Edit
              </button>

              <button
                className="delete-btn"
                onClick={() => deleteTask(task._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  )
}


function App() {
  const [tasks, setTasks] = useState([])
  const [page, setPage] = useState('Dashboard')
  const [theme, setTheme] = useState(
    () => localStorage.getItem('taskflow-theme') || 'light'
  )

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [dueDate, setDueDate] = useState('')
  const [editingId, setEditingId] = useState(null)

  const [filter, setFilter] = useState('All')
  const [sort, setSort] = useState('newest')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    const fetchTasks = async () => {
      try {
        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Unable to load tasks')
        }

        const data = await response.json()
        if (!cancelled) {
          setTasks(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchTasks()

    return () => {
      cancelled = true
    }
  }, [])

  // Save theme preference
  useEffect(() => {
    localStorage.setItem('taskflow-theme', theme)
  }, [theme])

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setPriority('Medium')
    setDueDate('')
    setEditingId(null)
  }

  // Add or edit task
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (title.trim().length < 2) {
      setError('Task title must contain at least 2 characters')
      return
    }

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate: dueDate || null
    }

    try {
      setError('')

      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save task')
      }

      if (editingId) {
        setTasks(prev =>
          prev.map(task => task._id === editingId ? data : task)
        )
      } else {
        setTasks(prev => [data, ...prev])
      }

      resetForm()
    } catch (err) {
      setError(err.message)
    }
  }

  // Load task details for editing
  const editTask = (task) => {
    setTitle(task.title)
    setDescription(task.description || '')
    setPriority(task.priority)
    setDueDate(
      task.dueDate
        ? new Date(task.dueDate).toISOString().slice(0, 10)
        : ''
    )
    setEditingId(task._id)
    setPage('My Tasks')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Complete or undo task
  const toggleTask = async (task) => {
    try {
      setError('')

      const response = await fetch(`${API_URL}/${task._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ done: !task.done })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update task')
      }

      setTasks(prev =>
        prev.map(item => item._id === task._id ? data : item)
      )
    } catch (err) {
      setError(err.message)
    }
  }

  // Delete task
  const deleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }

    try {
      setError('')

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete task')
      }

      setTasks(prev => prev.filter(task => task._id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const isOverdue = (task) => {
    if (!task.dueDate || task.done) return false
    const date = new Date(task.dueDate)
    date.setHours(0, 0, 0, 0)
    return date < today
  }

  const completed = tasks.filter(task => task.done).length
  const pending = tasks.length - completed
  const overdue = tasks.filter(isOverdue).length

  const visibleTasks = tasks
    .filter(task => {
      if (filter === 'Pending') return !task.done
      if (filter === 'Completed') return task.done
      return true
    })
    .sort((a, b) => {
      if (sort === 'dueDate') {
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return new Date(a.dueDate) - new Date(b.dueDate)
      }
      if (sort === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt)
      }
      return new Date(b.createdAt) - new Date(a.createdAt)
    })

  

  return (
    <div className={`app ${theme}`}>
      <aside className="sidebar">
        <h2 className="brand">✦ TaskFlow</h2>

        <nav className="navigation">
          <button
            className={page === 'Dashboard' ? 'nav-item active' : 'nav-item'}
            onClick={() => setPage('Dashboard')}
          >
            ▦ Dashboard
          </button>

          <button
            className={page === 'My Tasks' ? 'nav-item active' : 'nav-item'}
            onClick={() => setPage('My Tasks')}
          >
            ✓ My Tasks
          </button>

          <button
            className={page === 'Settings' ? 'nav-item active' : 'nav-item'}
            onClick={() => setPage('Settings')}
          >
            ⚙ Settings
          </button>
        </nav>

        <div className="sidebar-bottom">
          Stay focused. Stay productive.
        </div>
      </aside>

      <main className="main-content">
        <header className="top-header">
          <div>
            <p className="welcome">YOUR WORKSPACE</p>
            <h1>{page}</h1>
            <p className="subtitle">
              {page === 'Dashboard'
                ? 'Organize your day, one task at a time.'
                : page === 'My Tasks'
                  ? 'View and manage all your tasks.'
                  : 'Customize your TaskFlow experience.'}
            </p>
          </div>

          <div className="profile">K</div>
        </header>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {page === 'Dashboard' && (
          <>
            <section className="stats">
              <div className="stat-card">
                <span>Total Tasks</span>
                <h2>{tasks.length}</h2>
              </div>

              <div className="stat-card">
                <span>Pending Tasks</span>
                <h2>{pending}</h2>
              </div>

              <div className="stat-card">
                <span>Completed Tasks</span>
                <h2>{completed}</h2>
              </div>

              <div className="stat-card">
                <span>Overdue Tasks</span>
                <h2>{overdue}</h2>
              </div>
            </section>

            <section className="task-section">
              <div className="section-heading">
                <div>
                  <h2>Recent Tasks</h2>
                  <p>Your latest activities</p>
                </div>

                <button
                  className="secondary-btn"
                  onClick={() => setPage('My Tasks')}
                >
                  View All
                </button>
              </div>

              <TaskList
  loading={loading}
  visibleTasks={visibleTasks}
  toggleTask={toggleTask}
  isOverdue={isOverdue}
  editTask={editTask}
  deleteTask={deleteTask}
/>
            </section>
          </>
        )}

        {page === 'My Tasks' && (
          <section className="task-section">
            <div className="section-heading">
              <div>
                <h2>{editingId ? 'Edit Task' : 'Add New Task'}</h2>
                <p>Create and manage your daily activities</p>
              </div>
            </div>

            <form className="task-form" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Task title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                minLength={2}
                maxLength={100}
                required
              />

              <textarea
                placeholder="Task description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                maxLength={500}
              />

              <div className="form-row">
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value)}
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>

                <input
                  type="date"
                  value={dueDate}
                  min={new Date().toLocaleDateString('en-CA')}
                  onChange={e => setDueDate(e.target.value)}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="primary-btn">
                  {editingId ? 'Update Task' : '+ Add Task'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="section-heading list-heading">
              <div>
                <h2>All Tasks</h2>
                <p>{tasks.length} tasks in your workspace</p>
              </div>
            </div>

            <div className="toolbar">
              <select
                value={filter}
                onChange={e => setFilter(e.target.value)}
              >
                <option>All</option>
                <option>Pending</option>
                <option>Completed</option>
              </select>

              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="dueDate">Due Date</option>
              </select>
            </div>

            <TaskList />
          </section>
        )}

        {page === 'Settings' && (
          <section className="task-section settings-section">
            <h2>Appearance Settings</h2>
            <p>Choose the theme you prefer for TaskFlow.</p>

            <div className="theme-options">
              <button
                className={theme === 'light' ? 'theme-option selected' : 'theme-option'}
                onClick={() => setTheme('light')}
              >
                ☀ Light Mode
              </button>

              <button
                className={theme === 'dark' ? 'theme-option selected' : 'theme-option'}
                onClick={() => setTheme('dark')}
              >
                ☾ Dark Mode
              </button>
            </div>
          </section>
        )}

        <footer>TaskFlow © 2026 | Make every day productive.</footer>
      </main>
    </div>
  )
}

export default App
