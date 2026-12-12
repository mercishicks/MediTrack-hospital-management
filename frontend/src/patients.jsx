import { useEffect, useState } from 'react'
import api from './services/api'
import './patients.css'

function Patients() {
  const [patients, setPatients] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingPatient, setEditingPatient] = useState(null)

  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const initialForm = {
    first_name: '',
    last_name: '',
    gender: '',
    date_of_birth: '',
    phone: '',
    email: '',
    address: ''
  }

  const [form, setForm] = useState(initialForm)

  // FETCH PATIENTS
  const fetchPatients = async () => {
    try {
      setLoading(true)

      const response = await api.get('patients/')

      setPatients(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      )

      setError('')
    } catch (err) {
      setError('Unable to load patients. Check that Django is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPatients()
  }, [])

  // HANDLE FORM INPUTS
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  // CALCULATE AGE
  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return ''

    const birthDate = new Date(dateOfBirth)
    const today = new Date()

    let age = today.getFullYear() - birthDate.getFullYear()

    const monthDifference = today.getMonth() - birthDate.getMonth()

    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--
    }

    return age
  }

  // NORMALIZE KENYAN PHONE NUMBER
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

  // RESET FORM
  const resetForm = () => {
    setForm(initialForm)
    setEditingPatient(null)
    setShowForm(false)
    setError('')
  }

  // OPEN EDIT FORM
  const handleEdit = (patient) => {
    setEditingPatient(patient)

    setForm({
      first_name: patient.first_name || '',
      last_name: patient.last_name || '',
      gender: patient.gender || '',
      date_of_birth: patient.date_of_birth || '',
      phone: patient.phone || '',
      email: patient.email || '',
      address: patient.address || ''
    })

    setShowForm(true)
    setError('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // SAVE NEW OR UPDATED PATIENT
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

      const patientData = {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        gender: form.gender,
        date_of_birth: form.date_of_birth,
        phone: normalizedPhone,
        email: form.email.trim() || null,
        address: form.address.trim()
      }

      if (editingPatient) {

        // UPDATE EXISTING PATIENT
        await api.patch(
          `patients/${editingPatient.id}/`,
          patientData
        )

        alert('Patient updated successfully!')

      } else {

        // REGISTER NEW PATIENT
        patientData.patient_id = `PT${Date.now()}`

        await api.post('patients/', patientData)

        alert('Patient registered successfully!')
      }

      await fetchPatients()

      resetForm()

    } catch (err) {
      const details = err.response?.data

      setError(
        details
          ? `Operation failed: ${JSON.stringify(details)}`
          : 'Unable to save patient. Check your connection and try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  // DELETE PATIENT
  const handleDelete = async (patient) => {

    const confirmed = window.confirm(
      `Are you sure you want to delete ${patient.first_name} ${patient.last_name}? This action cannot be undone.`
    )

    if (!confirmed) return

    try {
      setError('')

      await api.delete(`patients/${patient.id}/`)

      alert('Patient deleted successfully!')

      await fetchPatients()

    } catch (err) {
      const details = err.response?.data

      setError(
        details
          ? `Deletion failed: ${JSON.stringify(details)}`
          : 'Unable to delete patient. Check your connection.'
      )
    }
  }

  // SEARCH PATIENTS
  const filteredPatients = patients.filter((patient) =>
    `${patient.first_name} ${patient.last_name} ${patient.patient_id}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="patients-page">

      {/* HEADER */}

      <div className="patients-header">

        <div>
          <h2>Patient Management</h2>
          <p>Register and manage hospital patients.</p>
        </div>

        <button
          className="add-patient-btn"
          onClick={() => {
            if (showForm) {
              resetForm()
            } else {
              setEditingPatient(null)
              setForm(initialForm)
              setShowForm(true)
              setError('')
            }
          }}
        >
          {showForm ? 'Cancel' : '+ Add Patient'}
        </button>

      </div>

      {/* PATIENT SUMMARY */}

      <div className="patient-summary">
        <h3>Total Patients</h3>
        <h1>{patients.length}</h1>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* PATIENT FORM */}

      {showForm && (

        <div className="patient-form-section">

          <h3>
            {editingPatient ? 'Edit Patient Details' : 'Register New Patient'}
          </h3>

          <form onSubmit={handleSubmit}>

            <input
              type="text"
              name="first_name"
              placeholder="First Name"
              value={form.first_name}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="last_name"
              placeholder="Last Name"
              value={form.last_name}
              onChange={handleChange}
              required
            />

            <select
              name="gender"
              value={form.gender}
              onChange={handleChange}
              required
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            <label>Date of Birth</label>

            <input
              type="date"
              name="date_of_birth"
              value={form.date_of_birth}
              onChange={handleChange}
              required
            />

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
              placeholder="Email Address (Optional)"
              value={form.email}
              onChange={handleChange}
            />

            <textarea
              name="address"
              placeholder="Patient Address"
              value={form.address}
              onChange={handleChange}
              required
            />

            <button
              type="submit"
              className="save-btn"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : editingPatient
                  ? 'Update Patient'
                  : 'Save Patient'}
            </button>

            <button
              type="button"
              className="save-btn"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel
            </button>

          </form>

        </div>
      )}

      {/* PATIENT RECORDS */}

      <div className="patients-table-section">

        <div className="table-heading">

          <h3>Patient Records</h3>

          <input
            type="search"
            placeholder="Search patients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        <div className="table-wrapper">

          <table>

            <thead>

              <tr>
                <th>Patient ID</th>
                <th>Full Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>

            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td colSpan="7">Loading patients...</td>
                </tr>

              ) : (

                filteredPatients.map((patient) => (

                  <tr key={patient.id}>

                    <td>{patient.patient_id}</td>

                    <td>
                      {patient.first_name} {patient.last_name}
                    </td>

                    <td>
                      {calculateAge(patient.date_of_birth)}
                    </td>

                    <td>{patient.gender}</td>

                    <td>{patient.phone}</td>

                    <td>{patient.email || 'N/A'}</td>

                    <td>

                      <button
                        type="button"
                        onClick={() => handleEdit(patient)}
                        className="edit-btn"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(patient)}
                        className="delete-btn"
                      >
                        Delete
                      </button>

                    </td>

                  </tr>

                ))

              )}

              {!loading && filteredPatients.length === 0 && (

                <tr>
                  <td colSpan="7">No patients found.</td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  )
}

export default Patients