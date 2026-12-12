
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

function Register() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    username: '',
    email: '',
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
      await api.post('/auth/register', formData)
      navigate('/login')
    } catch (err) {
      const data = err.response?.data
      setError(
        data
          ? Object.values(data).flat().join(' ')
          : 'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-slate-950 flex items-start justify-center px-3 py-6 sm:items-center">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md min-w-0 bg-slate-900 p-5 sm:p-8 rounded-xl shadow-lg"
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
          Create Account
        </h1>

        <p className="text-sm sm:text-base text-slate-400 mb-6">
          Register to book your event tickets.
        </p>

        {error && (
          <p className="break-words bg-red-500/10 text-red-400 p-3 rounded mb-4">
            {error}
          </p>
        )}

        <label className="text-slate-300 block mb-2">Username</label>
        <input
          name="username"
          value={formData.username}
          onChange={handleChange}
          required
          className="w-full min-w-0 box-border p-3 mb-4 rounded bg-slate-800 text-white border border-slate-700"
          placeholder="Enter username"
        />

        <label className="text-slate-300 block mb-2">Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full min-w-0 box-border p-3 mb-4 rounded bg-slate-800 text-white border border-slate-700"
          placeholder="Enter email"
        />

        <label className="text-slate-300 block mb-2">Password</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
          className="w-full min-w-0 box-border p-3 mb-6 rounded bg-slate-800 text-white border border-slate-700"
          placeholder="Create password"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full box-border bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold p-3 rounded"
        >
          {loading ? 'Creating Account...' : 'Register'}
        </button>

        <p className="text-center text-sm sm:text-base text-slate-400 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 hover:underline">
            Login
          </Link>
        </p>
      </form>
    </div>
  )
}

export default Register
