import { useState, useEffect } from 'react'
import { useAuth } from './contexts/AuthContext'
import { projectModel, Project } from './models/ProjectModel'
import { todoModel, Todo } from './models/TodoModel'
import AuthPage from './pages/Auth'

const PROJECT_COLORS = [
  '#EF4444', '#F97316', '#EAB308', '#22C55E',
  '#14B8A6', '#3B82F6', '#8B5CF6', '#EC4899',
]

const PRIORITY_COLORS: Record<number, string> = {
  1: '#EF4444', // Critical - Red
  2: '#F97316', // High - Orange
  3: '#EAB308', // Medium - Yellow
  4: '#9CA3AF', // Low - Gray
}

export default function App() {
  const { user, loading, signOut } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [todos, setTodos] = useState<Todo[]>([])
  const [newTodo, setNewTodo] = useState('')
  const [newPriority, setNewPriority] = useState(3)
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [showProjectForm, setShowProjectForm] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [newProjectColor, setNewProjectColor] = useState(PROJECT_COLORS[0])

  useEffect(() => {
    if (user) loadData()
  }, [user])

  const loadData = async () => {
    if (!user) return
    try {
      const [projectsData, todosData] = await Promise.all([
        projectModel.getAllByUserId(user.id),
        todoModel.getAllByUserId(user.id),
      ])
      setProjects(projectsData)
      setTodos(todosData)
    } catch (e) {
      console.error(e)
    }
  }

  const addTodo = async () => {
    if (!newTodo.trim() || !user) return
    try {
      const todo = await todoModel.create(user.id, {
        title: newTodo.trim(),
        project_id: selectedProject || undefined,
        priority: newPriority,
      })
      setTodos([todo, ...todos])
      setNewTodo('')
      setNewPriority(3)
    } catch (e) {
      console.error(e)
    }
  }

  const toggleTodo = async (id: string) => {
    const todo = todos.find(t => t.id === id)
    if (!todo || !user) return
    try {
      const updated = await todoModel.update(id, user.id, { completed: !todo.completed })
      setTodos(todos.map(t => t.id === id ? updated : t))
    } catch (e) {
      console.error(e)
    }
  }

  const deleteTodo = async (id: string) => {
    if (!user) return
    try {
      await todoModel.delete(id, user.id)
      setTodos(todos.filter(t => t.id !== id))
    } catch (e) {
      console.error(e)
    }
  }

  const createProject = async () => {
    if (!newProjectName.trim() || !user) return
    try {
      const project = await projectModel.create(user.id, {
        name: newProjectName.trim(),
        color: newProjectColor,
      })
      setProjects([project, ...projects])
      setNewProjectName('')
      setShowProjectForm(false)
    } catch (e) {
      console.error(e)
    }
  }

  const deleteProject = async (id: string) => {
    if (!user) return
    try {
      await projectModel.delete(id, user.id)
      setProjects(projects.filter(p => p.id !== id))
      if (selectedProject === id) setSelectedProject(null)
    } catch (e) {
      console.error(e)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    setProjects([])
    setTodos([])
  }

  const filteredTodos = todos
    .filter(t => {
      if (filter === 'active') return !t.completed
      if (filter === 'completed') return t.completed
      return true
    })
    .filter(t => {
      if (selectedProject) return t.project_id === selectedProject
      return true
    })

  if (loading) {
    return (
      <div className="loading">
        <p>Loading...</p>
      </div>
    )
  }

  if (!user) {
    return <AuthPage />
  }

  return (
    <div className="container">
      <div className="header">
        <h1>FocusForge</h1>
        <button className="btn btn-outline" onClick={handleSignOut}>Sign Out</button>
      </div>

      {/* Projects */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>Projects</h2>
          <button className="btn btn-outline" onClick={() => setShowProjectForm(true)}>+ New</button>
        </div>
        <div>
          <div
            className={`project-item ${!selectedProject ? 'active' : ''}`}
            onClick={() => setSelectedProject(null)}
          >
            <span className="project-dot" style={{ background: '#666' }} />
            All Todos ({todos.length})
          </div>
          {projects.map(project => (
            <div
              key={project.id}
              className={`project-item ${selectedProject === project.id ? 'active' : ''}`}
              onClick={() => setSelectedProject(project.id)}
              onContextMenu={(e) => {
                e.preventDefault()
                if (confirm('Delete project?')) deleteProject(project.id)
              }}
            >
              <span className="project-dot" style={{ background: project.color }} />
              {project.name} ({todos.filter(t => t.project_id === project.id).length})
            </div>
          ))}
        </div>
      </div>

      {/* New Project Form */}
      {showProjectForm && (
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>New Project</h3>
          <input
            className="input"
            placeholder="Project name"
            value={newProjectName}
            onChange={e => setNewProjectName(e.target.value)}
          />
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', marginBottom: 8 }}>Color</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {PROJECT_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setNewProjectColor(c)}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: c,
                    border: newProjectColor === c ? '3px solid #333' : 'none',
                  }}
                />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-outline" onClick={() => setShowProjectForm(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={createProject}>Create</button>
          </div>
        </div>
      )}

      {/* Add Todo */}
      <div className="card">
        <input
          className="input"
          placeholder="Add a new todo..."
          value={newTodo}
          onChange={e => setNewTodo(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTodo()}
        />
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label style={{ fontSize: 13, color: '#666' }}>Priority:</label>
          {[
            { value: 1, label: 'P1', color: '#EF4444' },
            { value: 2, label: 'P2', color: '#F97316' },
            { value: 3, label: 'P3', color: '#EAB308' },
            { value: 4, label: 'P4', color: '#9CA3AF' },
          ].map(p => (
            <button
              key={p.value}
              onClick={() => setNewPriority(p.value)}
              style={{
                padding: '4px 8px',
                borderRadius: 4,
                border: newPriority === p.value ? `2px solid ${p.color}` : '1px solid #ddd',
                background: newPriority === p.value ? p.color + '20' : 'transparent',
                color: p.color,
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 12,
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({todos.length})
        </button>
        <button
          className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
          onClick={() => setFilter('active')}
        >
          Active ({todos.filter(t => !t.completed).length})
        </button>
        <button
          className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          Completed ({todos.filter(t => t.completed).length})
        </button>
      </div>

      {/* Todo List */}
      {filteredTodos.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#999', marginTop: 40 }}>
          No todos yet. Add one above!
        </p>
      ) : (
        filteredTodos.map(todo => (
          <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <input
              type="checkbox"
              className="todo-checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
            />
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: PRIORITY_COLORS[todo.priority] || PRIORITY_COLORS[3],
                marginRight: 8,
              }}
            />
            <span className="todo-text">{todo.title}</span>
            <button className="todo-delete" onClick={() => deleteTodo(todo.id)}>
              ✕
            </button>
          </div>
        ))
      )}
    </div>
  )
}