import { useState, useEffect } from 'react'
import api from './services/api'
import './appointments.css'

function Appointments() {
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])

  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState(null)

  const [form, setForm] = useState({
    patient: '',
    doctor: '',
    appointment_date: '',
    appointment_time: '',
    status: 'Scheduled',
    reason: ''
  })

  const getResults = (response) => {
    if (Array.isArray(response.data)) {
      return response.data
    }

    if (Array.isArray(response.data.results)) {
      return response.data.results
    }

    return []
  }

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [
        appointmentResponse,
        patientResponse,
        doctorResponse
      ] = await Promise.all([
        api.get('appointments/'),
        api.get('patients/'),
        api.get('doctors/')
      ])

      setAppointments(getResults(appointmentResponse))
      setPatients(getResults(patientResponse))
      setDoctors(getResults(doctorResponse))

    } catch (err) {
      console.error(err)
      setError(
        'Unable to load appointment information. Check your backend server.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const resetForm = () => {
    setForm({
      patient: '',
      doctor: '',
      appointment_date: '',
      appointment_time: '',
      status: 'Scheduled',
      reason: ''
    })

    setEditingAppointment(null)
    setShowForm(false)
    setError('')
  }

  const getPatientName = (id) => {
    const patient = patients.find(
      p => Number(p.id) === Number(id)
    )

    return patient
      ? `${patient.first_name} ${patient.last_name}`
      : 'Unknown Patient'
  }

  const getDoctorName = (id) => {
    const doctor = doctors.find(
      d => Number(d.id) === Number(id)
    )

    return doctor
      ? `Dr. ${doctor.first_name} ${doctor.last_name}`
      : 'Unknown Doctor'
  }

  const getDepartment = (id) => {
    const doctor = doctors.find(
      d => Number(d.id) === Number(id)
    )

    return doctor?.department || doctor?.specialization || 'N/A'
  }

  const handleEdit = (appointment) => {
    setEditingAppointment(appointment)

    setForm({
      patient: String(appointment.patient || ''),
      doctor: String(appointment.doctor || ''),
      appointment_date: appointment.appointment_date || '',
      appointment_time: appointment.appointment_time || '',
      status: appointment.status || 'Scheduled',
      reason: appointment.reason || ''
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

      const appointmentData = {
        patient: Number(form.patient),
        doctor: Number(form.doctor),
        appointment_date: form.appointment_date,
        appointment_time: form.appointment_time,
        status: form.status,
        reason: form.reason
      }

      if (editingAppointment) {
        await api.patch(
          `appointments/${editingAppointment.id}/`,
          appointmentData
        )

        alert('Appointment updated successfully!')
      } else {
        await api.post('appointments/', appointmentData)

        alert('Appointment registered successfully!')
      }

      resetForm()
      await loadData()

    } catch (err) {
      console.error(err)

      const message = err.response?.data
        ? JSON.stringify(err.response.data)
        : 'Unable to save appointment.'

      setError(message)

    } finally {
      setSaving(false)
    }
  }

  const updateStatus = async (id, status) => {
    try {
      setError('')

      await api.patch(`appointments/${id}/`, {
        status
      })

      await loadData()

    } catch (err) {
      console.error(err)
      setError('Unable to update appointment status.')
    }
  }

  const handleDelete = (appointment) => {
    alert(
      `Delete option for appointment APT${String(appointment.id).padStart(3, '0')} will be completed later.`
    )
  }

  const filteredAppointments = appointments.filter((appointment) => {
    const patientName = getPatientName(appointment.patient)
    const doctorName = getDoctorName(appointment.doctor)
    const department = getDepartment(appointment.doctor)

    return `${appointment.id} ${patientName} ${doctorName} ${department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  })

  return (
    <div className="appointments-page">

      <div className="appointments-header">
        <div>
          <h2>Appointment Management</h2>
          <p>Schedule and manage hospital appointments.</p>
        </div>

        <button
          className="add-appointment-btn"
          onClick={() => {
            if (showForm) {
              resetForm()
            } else {
              setEditingAppointment(null)
              setShowForm(true)
            }
          }}
        >
          + New Appointment
        </button>
      </div>

      {error && (
        <div className="appointment-error">
          {error}
        </div>
      )}

      <div className="appointment-summary">

        <div>
          <h4>Total Appointments</h4>
          <h1>{appointments.length}</h1>
        </div>

        <div>
          <h4>Scheduled</h4>
          <h1>
            {appointments.filter(
              a => a.status === 'Scheduled'
            ).length}
          </h1>
        </div>

        <div>
          <h4>Completed</h4>
          <h1>
            {appointments.filter(
              a => a.status === 'Completed'
            ).length}
          </h1>
        </div>

        <div>
          <h4>Cancelled</h4>
          <h1>
            {appointments.filter(
              a => a.status === 'Cancelled'
            ).length}
          </h1>
        </div>

      </div>

      {showForm && (

        <div className="appointment-form-section">

          <h3>
            {editingAppointment
              ? 'Edit Appointment'
              : 'Book New Appointment'}
          </h3>

          <form onSubmit={handleSubmit}>

            <select
              name="patient"
              value={form.patient}
              onChange={handleChange}
              required
            >
              <option value="">Select Patient</option>

              {patients.map(patient => (
                <option key={patient.id} value={patient.id}>
                  {patient.first_name} {patient.last_name}
                </option>
              ))}

            </select>

            <select
              name="doctor"
              value={form.doctor}
              onChange={handleChange}
              required
            >
              <option value="">Select Doctor</option>

              {doctors.map(doctor => (
                <option key={doctor.id} value={doctor.id}>
                  Dr. {doctor.first_name} {doctor.last_name}
                  {' - '}
                  {doctor.department || doctor.specialization}
                </option>
              ))}

            </select>

            <input
              type="date"
              name="appointment_date"
              value={form.appointment_date}
              onChange={handleChange}
              required
            />

            <input
              type="time"
              name="appointment_time"
              value={form.appointment_time}
              onChange={handleChange}
              required
            />

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <textarea
              name="reason"
              placeholder="Reason for appointment (optional)"
              value={form.reason}
              onChange={handleChange}
            />

            <button
              type="submit"
              className="save-appointment-btn"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : editingAppointment
                  ? 'Update Appointment'
                  : 'Save Appointment'}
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

      <div className="appointments-table-section">

        <div className="appointments-table-heading">

          <h3>Registered Appointments</h3>

          <input
            type="search"
            placeholder="Search appointments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        {loading ? (

          <p className="appointment-message">
            Loading appointments...
          </p>

        ) : (

          <div className="appointments-table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>Appointment ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredAppointments.map(appointment => (

                  <tr key={appointment.id}>

                    <td>
                      APT{String(appointment.id).padStart(3, '0')}
                    </td>

                    <td>
                      {getPatientName(appointment.patient)}
                    </td>

                    <td>
                      {getDoctorName(appointment.doctor)}
                    </td>

                    <td>
                      {getDepartment(appointment.doctor)}
                    </td>

                    <td>{appointment.appointment_date}</td>

                    <td>{appointment.appointment_time}</td>

                    <td>
                      <span className={
                        appointment.status === 'Scheduled'
                          ? 'appointment-scheduled'
                          : appointment.status === 'Completed'
                            ? 'appointment-completed'
                            : 'appointment-cancelled'
                      }>
                        {appointment.status}
                      </span>
                    </td>

                    <td className="appointment-actions">

                      <button
                        type="button"
                        onClick={() => handleEdit(appointment)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(appointment)}
                      >
                        Delete
                      </button>

                      {appointment.status === 'Scheduled' && (
                        <>
                          <button
                            className="complete-btn"
                            onClick={() =>
                              updateStatus(appointment.id, 'Completed')
                            }
                          >
                            Complete
                          </button>

                          <button
                            className="cancel-btn"
                            onClick={() =>
                              updateStatus(appointment.id, 'Cancelled')
                            }
                          >
                            Cancel
                          </button>
                        </>
                      )}

                    </td>

                  </tr>

                ))}

                {filteredAppointments.length === 0 && (
                  <tr>
                    <td colSpan="8">
                      No appointments found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  )
}

export default Appointments