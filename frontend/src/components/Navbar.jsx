
import { Link, useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()
  const token = localStorage.getItem('access_token')

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    navigate('/login')
  }

  return (
    <nav className="w-full bg-slate-900 border-b border-slate-800 px-3 sm:px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <Link to="/" className="text-xl font-bold text-white text-center sm:text-left">
          EventBook
        </Link>

        <div className="w-full flex flex-wrap items-center justify-center gap-3 sm:w-auto sm:gap-5">

          <Link to="/" className="text-sm sm:text-base text-slate-300 hover:text-white">
            Events
          </Link>

          {token ? (
            <>
              <Link
                to="/my-bookings"
                className="text-sm sm:text-base text-slate-300 hover:text-white"
              >
                My Bookings
              </Link>

              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm sm:text-base"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm sm:text-base text-slate-300 hover:text-white"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg text-sm sm:text-base"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
