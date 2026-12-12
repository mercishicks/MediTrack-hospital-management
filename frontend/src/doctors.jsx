import { useEffect, useState } from 'react'
import api from './services/api'
import './doctors.css'

function Doctors() {
  const [doctors, setDoctors] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [editingDoctor, setEditingDoctor] = useState(null)

  const [form, setForm] = useState({
    name: '',
    specialization: '',
    department: '',
    phone: '',
    email: '',
    availability: 'Available'
  })

  const fetchDoctors = async () => {
    try {
      setLoading(true)

      const response = await api.get('doctors/')

      setDoctors(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      )

      setError('')
    } catch (err) {
      setError('Unable to load doctors. Check that Django is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDoctors()
  }, [])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const normalizePhone = (value) => {
    const cleaned = value.replace(/[\s()-]/g, '')

    if (/^0[17]\d{8}$/.test(cleaned)) {
      return '+254' + cleaned.substring(1)
    }

    if (/^\+254[17]\d{8}$/.test(cleaned)) {
      return cleaned
    }

    if (/^254[17]\d{8}$/.test(cleaned)) {
      return '+' + cleaned
    }

    return null
  }

  const resetForm = () => {
    setForm({
      name: '',
      specialization: '',
      department: '',
      phone: '',
      email: '',
      availability: 'Available'
    })

    setEditingDoctor(null)
    setShowForm(false)
    setError('')
  }

  const handleEdit = (doctor) => {
    setEditingDoctor(doctor)

    setForm({
      name: `${doctor.first_name || ''} ${doctor.last_name || ''}`.trim(),
      specialization: doctor.specialization || '',
      department: doctor.department || '',
      phone: doctor.phone || '',
      email: doctor.email || '',
      availability: doctor.is_available ? 'Available' : 'Unavailable'
    })

    setShowForm(true)
    setError('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')

      const normalizedPhone = normalizePhone(form.phone)

      if (!normalizedPhone) {
        setError(
          'Enter a valid Kenyan phone number, e.g. 0712345678, 0112345678 or +254712345678.'
        )
        return
      }

      const nameParts = form.name.trim().split(/\s+/)

      const firstName = nameParts.shift()
      const lastName = nameParts.join(' ') || firstName

      const doctorData = {
        first_name: firstName,
        last_name: lastName,
        specialization: form.specialization,
        department: form.department,
        phone: normalizedPhone,
        email: form.email.trim(),
        is_available: form.availability === 'Available'
      }

      if (editingDoctor) {
        await api.patch(`doctors/${editingDoctor.id}/`, doctorData)

        alert('Doctor details updated successfully!')
      } else {
        await api.post('doctors/', {
          doctor_id: `DR${Date.now()}`,
          ...doctorData
        })

        alert('Doctor registered successfully!')
      }

      await fetchDoctors()
      resetForm()

    } catch (err) {
      const details = err.response?.data

      setError(
        details
          ? `Operation failed: ${JSON.stringify(details)}`
          : 'Unable to save doctor details. Check your connection.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (doctor) => {
    alert(
      `Delete option for Dr. ${doctor.first_name} ${doctor.last_name} will be completed later.`
    )
  }

  const filteredDoctors = doctors.filter((doctor) =>
    `${doctor.first_name} ${doctor.last_name} ${doctor.doctor_id} ${doctor.specialization}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const availableDoctors = doctors.filter(
    (doctor) => doctor.is_available
  ).length

  return (
    <div className="doctors-page">

      <div className="doctors-header">
        <div>
          <h2>Doctor Management</h2>
          <p>Register and manage hospital doctors.</p>
        </div>

        <button
          className="add-doctor-btn"
          onClick={() => {
            if (showForm) {
              resetForm()
            } else {
              setEditingDoctor(null)
              setShowForm(true)
            }
          }}
        >
          + Add Doctor
        </button>
      </div>

      <div className="doctor-summary">

        <div>
          <h4>Total Doctors</h4>
          <h1>{doctors.length}</h1>
        </div>

        <div>
          <h4>Available Doctors</h4>
          <h1>{availableDoctors}</h1>
        </div>

      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {showForm && (
        <div className="doctor-form-section">

          <h3>
            {editingDoctor ? 'Edit Doctor Details' : 'Register New Doctor'}
          </h3>

          <form onSubmit={handleSubmit}>

            <input
              type="text"
              name="name"
              placeholder="Doctor Full Name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <select
              name="specialization"
              value={form.specialization}
              onChange={handleChange}
              required
            >
              <option value="">Select Specialization</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="General Medicine">General Medicine</option>
              <option value="Surgery">Surgery</option>
              <option value="Dermatology">Dermatology</option>
              <option value="Orthopedics">Orthopedics</option>
            </select>

            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              required
            >
              <option value="">Select Department</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="General Medicine">General Medicine</option>
              <option value="Surgery">Surgery</option>
              <option value="Dermatology">Dermatology</option>
              <option value="Orthopedics">Orthopedics</option>
            </select>

            <input
              type="tel"
              name="phone"
              placeholder="Phone Number (e.g. 0712345678)"
              value={form.phone}
              onChange={handleChange}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
              required
            />

            <select
              name="availability"
              value={form.availability}
              onChange={handleChange}
            >
              <option value="Available">Available</option>
              <option value="Unavailable">Unavailable</option>
            </select>

            <button
              type="submit"
              className="save-doctor-btn"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : editingDoctor
                  ? 'Update Doctor'
                  : 'Save Doctor'}
            </button>

            <button
              type="button"
              onClick={resetForm}
            >
              Cancel
            </button>

          </form>

        </div>
      )}

      <div className="doctors-table-section">

        <div className="doctors-table-heading">

          <h3>Registered Doctors</h3>

          <input
            type="search"
            placeholder="Search doctors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        <div className="doctors-table-wrapper">

          <table>

            <thead>
              <tr>
                <th>Doctor ID</th>
                <th>Doctor Name</th>
                <th>Specialization</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7">Loading doctors...</td>
                </tr>
              ) : filteredDoctors.map((doctor) => (

                <tr key={doctor.id}>

                  <td>{doctor.doctor_id}</td>

                  <td>
                    Dr. {doctor.first_name} {doctor.last_name}
                  </td>

                  <td>{doctor.specialization}</td>

                  <td>{doctor.phone}</td>

                  <td>{doctor.email}</td>

                  <td>
                    <span
                      className={
                        doctor.is_available
                          ? 'doctor-available'
                          : 'doctor-unavailable'
                      }
                    >
                      {doctor.is_available ? 'Available' : 'Unavailable'}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      onClick={() => handleEdit(doctor)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(doctor)}
                    >
                      Delete
                    </button>
                  </td>

                </tr>

              ))}

              {!loading && filteredDoctors.length === 0 && (
                <tr>
                  <td colSpan="7">
                    No doctors found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  )
}

export default Doctors