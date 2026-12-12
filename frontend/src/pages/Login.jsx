
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

function Login() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post('/auth/login', {
        username: formData.username,
        password: formData.password,
      })

      localStorage.setItem('access_token', response.data.access)
      localStorage.setItem('refresh_token', response.data.refresh)

      const payload = JSON.parse(
        atob(response.data.access.split('.')[1])
      )

      if (payload.role === 'admin') {
        navigate('/admin-dashboard')
      } else {
        navigate('/')
      }
    } catch (err) {
      console.error('Login error:', err.response?.data || err.message)

      setError(
        err.response?.data?.detail ||
        'Invalid username or password.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-slate-900 p-8 rounded-xl shadow-lg"
      >
        <h1 className="text-3xl font-bold text-white mb-2">
          Welcome Back
        </h1>

        <p className="text-slate-400 mb-6">
          Login to book your favourite events.
        </p>

        {error && (
          <p className="bg-red-500/10 text-red-400 p-3 rounded mb-4">
            {error}
          </p>
        )}

        <label className="text-slate-300 block mb-2">
          Username
        </label>

        <input
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          required
          className="w-full p-3 mb-4 rounded bg-slate-800 text-white border border-slate-700"
          placeholder="Enter username"
        />

        <label className="text-slate-300 block mb-2">
          Password
        </label>

        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
          className="w-full p-3 mb-6 rounded bg-slate-800 text-white border border-slate-700"
          placeholder="Enter password"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold p-3 rounded"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <p className="text-center text-slate-400 mt-5">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="text-indigo-400 hover:underline"
          >
            Register
          </Link>
        </p>
      </form>
    </div>
  )
}

export default Login
