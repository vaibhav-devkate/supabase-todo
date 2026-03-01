import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

function App() {
  const [todos, setTodos] = useState([])
  const [newTodo, setNewTodo] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchTodos()
  }, [])

  async function fetchTodos() {
    try {
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .order('id', { ascending: true })
      
      if (error) throw error
      setTodos(data || [])
    } catch (error) {
      setError(error.message)
      console.error('Error fetching todos:', error.message)
    }
  }

  async function addTodo() {
    if (!newTodo) return
    try {
      const { data, error } = await supabase
        .from('todos')
        .insert([{ task: newTodo }])
        .select()
      
      if (error) throw error
      setTodos([...todos, ...data])
      setNewTodo('')
    } catch (error) {
      setError(error.message)
      console.error('Error adding todo:', error.message)
    }
  }

  async function toggleTodo(id, is_completed) {
    try {
      const { error } = await supabase
        .from('todos')
        .update({ is_completed: !is_completed })
        .eq('id', id)
      
      if (error) throw error
      setTodos(todos.map(t => t.id === id ? { ...t, is_completed: !is_completed } : t))
    } catch (error) {
      setError(error.message)
      console.error('Error updating todo:', error.message)
    }
  }

  async function deleteTodo(id) {
    try {
      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      setTodos(todos.filter(t => t.id !== id))
    } catch (error) {
      setError(error.message)
      console.error('Error deleting todo:', error.message)
    }
  }

  return (
    <div className="container">
      <h1>Supabase Todo Demo</h1>
      
      {error && (
        <div style={{ color: '#ff6b6b', marginBottom: '1rem', padding: '0.5rem', background: '#3d1a1a', borderRadius: '4px' }}>
          <strong>Error:</strong> {error}
          <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
            Note: This error is expected if you haven't set up your Supabase project credentials yet.
          </p>
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input
          type="text"
          placeholder="New todo item..."
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
        />
        <button onClick={addTodo}>Add</button>
      </div>

      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            <span 
              onClick={() => toggleTodo(todo.id, todo.is_completed)}
              style={{ 
                textDecoration: todo.is_completed ? 'line-through' : 'none',
                cursor: 'pointer',
                flexGrow: 1,
                textAlign: 'left'
              }}
            >
              {todo.task}
            </span>
            <button 
              onClick={() => deleteTodo(todo.id)}
              style={{ background: '#ff6b6b', marginLeft: '0.5rem' }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      <div style={{ marginTop: '2rem', fontSize: '0.9rem', color: '#888', textAlign: 'left' }}>
        <h3>Setup Instructions:</h3>
        <p>1. Create a Supabase project at <a href="https://supabase.com" style={{color: '#3eaf7c'}}>supabase.com</a></p>
        <p>2. Create a table named <code>todos</code> with:</p>
        <ul>
          <li><code>id</code> (int8, primary key, auto-increment)</li>
          <li><code>task</code> (text)</li>
          <li><code>is_completed</code> (boolean, default: false)</li>
          <li><code>created_at</code> (timestamptz, default: now())</li>
        </ul>
        <p>3. Disable Row Level Security (RLS) or add a policy to allow anon access for this demo.</p>
        <p>4. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your <code>.env</code> file.</p>
      </div>
    </div>
  )
}

export default App
