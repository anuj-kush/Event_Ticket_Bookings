
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function AdminBookings() {
  const navigate = useNavigate()

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAllBookings = async () => {
      try {
        const response = await api.get('/admin/bookings/')
        const data = response.data

        setBookings(
          Array.isArray(data) ? data : data.results || []
        )
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load all bookings.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchAllBookings()
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">

      <button
        onClick={() => navigate('/admin-dashboard')}
        className="mb-6 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg"
      >
        ← Back to Admin Dashboard
      </button>

      <h1 className="text-3xl font-bold mb-2">
        All Customer Bookings
      </h1>

      <p className="text-slate-400 mb-8">
        Manage and monitor all event bookings.
      </p>

      {loading && (
        <p className="text-slate-400">
          Loading bookings...
        </p>
      )}

      {error && (
        <p className="bg-red-500/10 text-red-400 p-3 rounded mb-5">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

            <div className="bg-slate-900 p-5 rounded-xl">
              <p className="text-slate-400">Total Bookings</p>
              <h2 className="text-3xl font-bold mt-2">
                {bookings.length}
              </h2>
            </div>

            <div className="bg-slate-900 p-5 rounded-xl">
              <p className="text-slate-400">Confirmed</p>
              <h2 className="text-3xl font-bold text-green-400 mt-2">
                {bookings.filter(
                  b => b.status === 'confirmed'
                ).length}
              </h2>
            </div>

            <div className="bg-slate-900 p-5 rounded-xl">
              <p className="text-slate-400">Cancelled</p>
              <h2 className="text-3xl font-bold text-red-400 mt-2">
                {bookings.filter(
                  b => b.status === 'cancelled'
                ).length}
              </h2>
            </div>

          </div>

          {bookings.length === 0 ? (
            <div className="bg-slate-900 p-8 rounded-xl text-center">
              No bookings found.
            </div>
          ) : (
            <div className="overflow-x-auto bg-slate-900 rounded-xl">
              <table className="w-full text-left">
                <thead className="bg-slate-800 text-slate-300">
                  <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Event</th>
                    <th className="p-4">Tickets</th>
                    <th className="p-4">Total Price</th>
                    <th className="p-4">Booked At</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.map(booking => (
                    <tr
                      key={booking.id}
                      className="border-t border-slate-800"
                    >
                      <td className="p-4">{booking.id}</td>

                      <td className="p-4">
                        <p className="font-semibold">
                          {booking.customer_username}
                        </p>
                        <p className="text-slate-400 text-sm">
                          {booking.customer_email}
                        </p>
                      </td>

                      <td className="p-4">
                        {booking.event_name}
                      </td>

                      <td className="p-4">
                        {booking.tickets}
                      </td>

                      <td className="p-4">
                        ₹{booking.total_price}
                      </td>

                      <td className="p-4 text-sm text-slate-400">
                        {new Date(
                          booking.booked_at
                        ).toLocaleString()}
                      </td>

                      <td className="p-4">
                        <span className={
                          booking.status === 'confirmed'
                            ? 'text-green-400'
                            : 'text-red-400'
                        }>
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default AdminBookings
