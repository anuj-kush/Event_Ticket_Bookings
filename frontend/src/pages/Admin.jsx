
import { useEffect, useState } from 'react'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'

const initialForm = {
  event_code: '',
  name: '',
  venue: '',
  category: '',
  date_time: '',
  ticket_price: '',
  available_seats: '',
}

function Admin() {
  const [events, setEvents] = useState([])
  const [formData, setFormData] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const fetchEvents = async () => {
    try {
      const response = await api.get('/events/')
      const data = response.data
      setEvents(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError('Unable to load events. Check your admin permissions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const resetForm = () => {
    setFormData(initialForm)
    setEditingId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    const payload = {
      ...formData,
      date_time: new Date(formData.date_time).toISOString(),
      ticket_price: Number(formData.ticket_price),
      available_seats: Number(formData.available_seats),
    }

    try {
      if (editingId) {
        await api.put(`/events/${editingId}/`, payload)
        setMessage('Event updated successfully.')
      } else {
        await api.post('/events/', payload)
        setMessage('Event created successfully.')
      }

      resetForm()
      await fetchEvents()
    } catch (err) {
      const data = err.response?.data
      setError(
        data
          ? Object.entries(data)
              .map(([field, messages]) =>
                `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`
              )
              .join(' | ')
          : 'Unable to save event.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (event) => {
    setEditingId(event.id)
    setFormData({
      event_code: event.event_code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      date_time: new Date(event.date_time).toISOString().slice(0, 16),
      ticket_price: event.ticket_price,
      available_seats: event.available_seats,
    })
    setMessage('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return
    }

    setError('')
    setMessage('')

    try {
      await api.delete(`/events/${eventId}/`)
      setMessage('Event deleted successfully.')
      await fetchEvents()
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to delete event.'
      )
    }
  }

  const handleAddSeats = async (event) => {
    const input = window.prompt(
      `How many seats would you like to add to ${event.name}?`
    )

    if (input === null) return

    const seats = Number(input)

    if (!Number.isInteger(seats) || seats < 1) {
      setError('Enter a valid whole number of seats.')
      return
    }

    setError('')
    setMessage('')

    try {
      await api.post(`/events/${event.id}/add-seats/`, { seats })
      setMessage(`${seats} seats added successfully.`)
      await fetchEvents()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        'Unable to add seats.'
      )
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-8">
      <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
      <button
  onClick={() => navigate('/')}
  className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold mb-6"
>
  Browse Events & Book Tickets
</button>
      <button
  onClick={() => navigate('/admin-bookings')}
  className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
>
  View All Customer Bookings
</button>
      <p className="text-slate-400 mb-8">
        Manage events, ticket details, and available seats.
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

      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-8"
      >
        <h2 className="text-xl font-semibold mb-5">
          {editingId ? 'Edit Event' : 'Create New Event'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { name: 'event_code', label: 'Event Code', type: 'text' },
            { name: 'name', label: 'Event Name', type: 'text' },
            { name: 'venue', label: 'Venue', type: 'text' },
            { name: 'category', label: 'Category', type: 'text' },
            { name: 'date_time', label: 'Date and Time', type: 'datetime-local' },
            { name: 'ticket_price', label: 'Ticket Price', type: 'number' },
            { name: 'available_seats', label: 'Available Seats', type: 'number' },
          ].map((field) => (
            <label key={field.name} className="text-slate-300">
              {field.label}
              <input
                type={field.type}
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                required
                min={
                  field.name === 'ticket_price' ||
                  field.name === 'available_seats'
                    ? '0'
                    : undefined
                }
                step={field.name === 'ticket_price' ? '0.01' : '1'}
                className="block w-full mt-2 p-3 rounded-lg bg-slate-800 border border-slate-700 text-white"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 mt-5">
          <button
            type="submit"
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-5 py-3 rounded-lg font-semibold"
          >
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Event'
                : 'Create Event'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-slate-700 hover:bg-slate-600 px-5 py-3 rounded-lg"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <h2 className="text-xl font-semibold mb-4">Manage Events</h2>

      {loading ? (
        <p className="text-slate-400">Loading events...</p>
      ) : events.length === 0 ? (
        <p className="text-slate-400">No events found. Create your first event.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((event) => (
            <div
              key={event.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5"
            >
              <p className="text-indigo-400 text-sm">{event.event_code}</p>
              <h3 className="text-xl font-bold mt-2">{event.name}</h3>
              <p className="text-slate-400 mt-2">{event.venue}</p>
              <p className="text-slate-400">{event.category}</p>
              <p className="mt-3">Price: ₹{event.ticket_price}</p>
              <p className="text-slate-400">
                Available seats: {event.available_seats}
              </p>

              <div className="flex flex-wrap gap-2 mt-5">
                <button
                  onClick={() => handleEdit(event)}
                  className="bg-indigo-600 hover:bg-indigo-700 px-3 py-2 rounded"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleAddSeats(event)}
                  className="bg-emerald-700 hover:bg-emerald-800 px-3 py-2 rounded"
                >
                  Add Seats
                </button>
                <button
                  onClick={() => handleDelete(event.id)}
                  className="bg-red-600 hover:bg-red-700 px-3 py-2 rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Admin
