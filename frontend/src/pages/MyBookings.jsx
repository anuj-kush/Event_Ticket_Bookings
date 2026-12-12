
import { useEffect, useState } from 'react'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'

function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  const navigate = useNavigate()

  const handleBackToDashboard = () => {
  const token = localStorage.getItem('access_token')

  if (!token) {
    navigate('/login')
    return
  }

  const payload = JSON.parse(
    atob(token.split('.')[1])
  )

  if (payload.role === 'admin') {
    navigate('/admin-dashboard')
  } else {
    navigate('/')
  }
}

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings/me/')
      const data = response.data

      setBookings(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load your bookings.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    )

    if (!confirmed) return

    setCancellingId(bookingId)
    setError('')
    setMessage('')

    try {
      const response = await api.post(
        `/bookings/${bookingId}/cancel/`
      )

      setMessage(response.data.message || 'Booking cancelled successfully.')
      await fetchBookings()
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Unable to cancel booking.'
      )
    } finally {
      setCancellingId(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Loading your bookings...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      <button
  onClick={handleBackToDashboard}
  className="mb-6 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium"
>
  ← Back to Dashboard
</button>
      <h1 className="text-3xl font-bold mb-2">
        My Bookings
      </h1>

      <p className="text-slate-400 mb-8">
        View and manage your event ticket bookings.
      </p>

      {message && (
        <p className="bg-green-500/10 text-green-400 p-3 rounded mb-5">
          {message}
        </p>
      )}

      {error && (
        <p className="bg-red-500/10 text-red-400 p-3 rounded mb-5">
          {error}
        </p>
      )}

      {bookings.length === 0 ? (
        <div className="bg-slate-900 rounded-xl p-8 text-center">
          <h2 className="text-xl font-semibold">
            No bookings yet
          </h2>
          <p className="text-slate-400 mt-2">
            Browse upcoming events and book your first ticket.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6"
            >
              <h2 className="text-xl font-bold mb-3">
                {booking.event_name}
              </h2>

              <p className="text-slate-400">
                Booking ID: {booking.id}
              </p>

              <p className="text-slate-400 mt-2">
                Tickets: {booking.tickets}
              </p>

              <p className="mt-2">
                Total Price: ₹{booking.total_price}
              </p>

              <p className="text-slate-400 mt-2">
                Event Date: {new Date(
                  booking.event_date_time
                ).toLocaleString()}
              </p>

              <p className="mt-3">
                Status:{' '}
                <span
                  className={
                    booking.status === 'confirmed'
                      ? 'text-green-400'
                      : 'text-red-400'
                  }
                >
                  {booking.status}
                </span>
              </p>

              {booking.status === 'confirmed' && (
                <button
                  onClick={() => handleCancel(booking.id)}
                  disabled={cancellingId === booking.id}
                  className="w-full mt-5 bg-red-600 hover:bg-red-700 disabled:opacity-50 p-3 rounded-lg font-semibold"
                >
                  {cancellingId === booking.id
                    ? 'Cancelling...'
                    : 'Cancel Booking'}
                </button>
              )}

            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyBookings
