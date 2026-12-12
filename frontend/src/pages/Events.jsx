
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function Events() {
  const navigate = useNavigate()

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [bookingId, setBookingId] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [filters, setFilters] = useState({
    search: '',
    date_after: '',
    date_before: '',
    price_min: '',
    price_max: '',
  })

  const fetchEvents = async (searchFilters = {}) => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/events/search/', {
        params: searchFilters,
      })

      const data = response.data
      setEvents(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError('Unable to load events. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    })
  }

  const handleSearch = (e) => {
    e.preventDefault()

    const activeFilters = Object.fromEntries(
      Object.entries(filters).filter(
        ([, value]) => value !== ''
      )
    )

    fetchEvents(activeFilters)
  }

  const handleClear = () => {
    const emptyFilters = {
      search: '',
      date_after: '',
      date_before: '',
      price_min: '',
      price_max: '',
    }

    setFilters(emptyFilters)
    fetchEvents()
  }

  const handleBook = async (event) => {
    if (!localStorage.getItem('access_token')) {
      navigate('/login')
      return
    }

    const input = window.prompt(
      `How many tickets would you like for ${event.name}?`
    )

    if (input === null) return

    const tickets = Number(input)

    if (!Number.isInteger(tickets) || tickets < 1) {
      setError('Please enter a valid whole number of tickets.')
      return
    }

    if (tickets > event.available_seats) {
      setError('Not enough seats available.')
      return
    }

    setBookingId(event.id)
    setError('')
    setMessage('')

    try {
      const response = await api.post(
        `/events/${event.id}/book/`,
        { tickets }
      )

      setMessage(
        `Booking successful! Booking ID: ${response.data.id}`
      )

      await fetchEvents(
        Object.fromEntries(
          Object.entries(filters).filter(([, value]) => value !== '')
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Booking failed. Please try again.'
      )
    } finally {
      setBookingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-8">
      <h1 className="text-3xl font-bold mb-2">
        Upcoming Events
      </h1>

      <p className="text-slate-400 mb-8">
        Discover and book your favourite events.
      </p>

      <form
        onSubmit={handleSearch}
        className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-8"
      >
        <h2 className="text-lg font-semibold mb-4">
          Search and Filter Events
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <input
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Search name, venue or category"
            className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-white"
          />

          <input
            type="date"
            name="date_after"
            value={filters.date_after}
            onChange={handleFilterChange}
            className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-white"
          />

          <input
            type="date"
            name="date_before"
            value={filters.date_before}
            onChange={handleFilterChange}
            className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-white"
          />

          <input
            type="number"
            name="price_min"
            min="0"
            value={filters.price_min}
            onChange={handleFilterChange}
            placeholder="Minimum price"
            className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-white"
          />

          <input
            type="number"
            name="price_max"
            min="0"
            value={filters.price_max}
            onChange={handleFilterChange}
            placeholder="Maximum price"
            className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-white"
          />
        </div>

        <div className="flex gap-3 mt-5">
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 px-5 py-2 rounded-lg font-semibold"
          >
            Search
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="bg-slate-700 hover:bg-slate-600 px-5 py-2 rounded-lg"
          >
            Clear Filters
          </button>
        </div>
      </form>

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

      {loading ? (
        <p className="text-slate-400">Loading events...</p>
      ) : events.length === 0 ? (
        <p className="text-slate-400">
          No upcoming events found. Try changing your filters.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <div
              key={event.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6"
            >
              <span className="text-indigo-400 text-sm">
                {event.category}
              </span>

              <h2 className="text-xl font-bold mt-2 mb-3">
                {event.name}
              </h2>

              <p className="text-slate-400">
                Venue: {event.venue}
              </p>

              <p className="text-slate-400 mt-2">
                Date: {new Date(event.date_time).toLocaleString()}
              </p>

              <p className="mt-4">
                Ticket Price: ₹{event.ticket_price}
              </p>

              <p className="text-slate-400 mt-2">
                Available Seats: {event.available_seats}
              </p>

              <button
                onClick={() => handleBook(event)}
                disabled={
                  event.available_seats === 0 ||
                  bookingId === event.id
                }
                className="w-full mt-5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700 disabled:cursor-not-allowed p-3 rounded-lg font-semibold"
              >
                {bookingId === event.id
                  ? 'Booking...'
                  : event.available_seats === 0
                    ? 'Sold Out'
                    : 'Book Tickets'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Events
