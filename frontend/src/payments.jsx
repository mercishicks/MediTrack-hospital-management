import React, { useState, useEffect } from 'react'
import api from './services/api'
import './payments.css'

function Payments() {
  const [payments, setPayments] = useState([])
  const [patients, setPatients] = useState([])
  const [appointments, setAppointments] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingPayment, setEditingPayment] = useState(null)

  const [newPayment, setNewPayment] = useState({
    patient: '',
    appointment: '',
    amount: '',
    payment_method: 'M-Pesa',
    status: 'Pending',
    transaction_reference: '',
    description: ''
  })

  const getResults = (data) => {
    return Array.isArray(data) ? data : data.results || []
  }

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [paymentRes, patientRes, appointmentRes] =
        await Promise.all([
          api.get('payments/'),
          api.get('patients/'),
          api.get('appointments/')
        ])

      setPayments(getResults(paymentRes.data))
      setPatients(getResults(patientRes.data))
      setAppointments(getResults(appointmentRes.data))

    } catch (err) {
      console.error(err)
      setError('Unable to load payment records. Check that the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleChange = (e) => {
    setNewPayment({
      ...newPayment,
      [e.target.name]: e.target.value
    })
  }

  const resetForm = () => {
    setNewPayment({
      patient: '',
      appointment: '',
      amount: '',
      payment_method: 'M-Pesa',
      status: 'Pending',
      transaction_reference: '',
      description: ''
    })

    setEditingPayment(null)
    setError('')
  }

  const handleEdit = (payment) => {
    setEditingPayment(payment)

    setNewPayment({
      patient: String(payment.patient || ''),
      appointment: payment.appointment
        ? String(payment.appointment)
        : '',
      amount: payment.amount || '',
      payment_method: payment.payment_method || 'M-Pesa',
      status: payment.status || 'Pending',
      transaction_reference: payment.transaction_reference || '',
      description: payment.description || ''
    })

    setError('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  const addPayment = async (e) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')

      const paymentData = {
        patient: Number(newPayment.patient),
        appointment: newPayment.appointment
          ? Number(newPayment.appointment)
          : null,
        amount: newPayment.amount,
        payment_method: newPayment.payment_method,
        status: newPayment.status,
        transaction_reference:
          newPayment.transaction_reference.trim() || null,
        description: newPayment.description.trim()
      }

      if (editingPayment) {
        await api.patch(
          `payments/${editingPayment.id}/`,
          paymentData
        )

        alert('Payment updated successfully!')
      } else {
        await api.post('payments/', paymentData)

        alert('Payment successfully recorded!')
      }

      resetForm()
      await loadData()

    } catch (err) {
      console.error(err)

      const details = err.response?.data

      setError(
        details
          ? `Payment operation failed: ${JSON.stringify(details)}`
          : 'Payment could not be saved. Please check the information and try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (payment) => {
    alert(
      `Delete option for payment PAY${String(payment.id).padStart(3, '0')} will be completed later.`
    )
  }

  const getPatientName = (id) => {
    const patient = patients.find(
      (p) => Number(p.id) === Number(id)
    )

    return patient
      ? `${patient.first_name} ${patient.last_name}`
      : `Patient #${id}`
  }

  const getAppointment = (id) => {
    if (!id) return 'No appointment'

    const appointment = appointments.find(
      (a) => Number(a.id) === Number(id)
    )

    return appointment
      ? `Appointment #${appointment.id}`
      : `Appointment #${id}`
  }

  const filteredPayments = payments.filter((payment) =>
    getPatientName(payment.patient)
      .toLowerCase()
      .includes(search.toLowerCase()) ||
    String(payment.id).includes(search)
  )

  const paidPayments = payments.filter(
    (payment) => payment.status === 'Paid'
  )

  const pendingPayments = payments.filter(
    (payment) => payment.status === 'Pending'
  )

  const totalRevenue = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount),
    0
  )

  return (
    <div className="payments-container">

      <div className="payments-header">
        <h1>Payment Management</h1>
        <p>Manage patient payments and hospital revenue.</p>
      </div>

      {error && <p className="payment-error">{error}</p>}

      <div className="payment-stats">

        <div className="payment-card">
          <h3>Total Payments</h3>
          <h2>{payments.length}</h2>
        </div>

        <div className="payment-card">
          <h3>Completed Payments</h3>
          <h2>{paidPayments.length}</h2>
        </div>

        <div className="payment-card">
          <h3>Pending Payments</h3>
          <h2>{pendingPayments.length}</h2>
        </div>

        <div className="payment-card">
          <h3>Total Revenue</h3>
          <h2>Ksh {totalRevenue.toLocaleString()}</h2>
        </div>

      </div>

      <div className="payment-form-container">

        <h2>
          {editingPayment ? 'Edit Payment' : 'Record New Payment'}
        </h2>

        <form onSubmit={addPayment}>

          <div className="payment-form-grid">

            <select
              name="patient"
              value={newPayment.patient}
              onChange={handleChange}
              required
            >
              <option value="">Select Patient</option>

              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.first_name} {patient.last_name}
                </option>
              ))}
            </select>

            <select
              name="appointment"
              value={newPayment.appointment}
              onChange={handleChange}
            >
              <option value="">No Appointment (Optional)</option>

              {appointments.map((appointment) => (
                <option key={appointment.id} value={appointment.id}>
                  Appointment #{appointment.id}
                </option>
              ))}
            </select>

            <input
              type="number"
              name="amount"
              placeholder="Amount (Ksh)"
              value={newPayment.amount}
              onChange={handleChange}
              min="1"
              step="0.01"
              required
            />

            <select
              name="payment_method"
              value={newPayment.payment_method}
              onChange={handleChange}
              required
            >
              <option value="M-Pesa">M-Pesa</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Insurance">Insurance</option>
            </select>

            <select
              name="status"
              value={newPayment.status}
              onChange={handleChange}
            >
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
            </select>

            <input
              type="text"
              name="transaction_reference"
              placeholder="Transaction Reference (Optional)"
              value={newPayment.transaction_reference}
              onChange={handleChange}
            />

            <input
              type="text"
              name="description"
              placeholder="Payment Description (Optional)"
              value={newPayment.description}
              onChange={handleChange}
            />

          </div>

          <button
            type="submit"
            className="payment-submit-btn"
            disabled={saving}
          >
            {saving
              ? 'Saving...'
              : editingPayment
                ? 'Update Payment'
                : 'Record Payment'}
          </button>

          {editingPayment && (
            <button
              type="button"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}

        </form>

      </div>

      <div className="payment-records">

        <div className="payment-records-header">
          <h2>Payment Records</h2>

          <input
            type="text"
            placeholder="Search by patient or payment ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="payment-table-wrapper">

          <table>

            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Patient</th>
                <th>Appointment</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="8">Loading payments...</td>
                </tr>
              ) : filteredPayments.map((payment) => (

                <tr key={payment.id}>

                  <td>
                    PAY{String(payment.id).padStart(3, '0')}
                  </td>

                  <td>{getPatientName(payment.patient)}</td>

                  <td>{getAppointment(payment.appointment)}</td>

                  <td>
                    Ksh {Number(payment.amount).toLocaleString()}
                  </td>

                  <td>{payment.payment_method}</td>

                  <td>
                    {payment.payment_date
                      ? new Date(payment.payment_date).toLocaleDateString()
                      : 'N/A'}
                  </td>

                  <td>
                    <span className={`payment-status ${payment.status.toLowerCase()}`}>
                      {payment.status}
                    </span>
                  </td>

                  <td>

                    <button
                      type="button"
                      onClick={() => handleEdit(payment)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(payment)}
                    >
                      Delete
                    </button>

                  </td>

                </tr>

              ))}

              {!loading && filteredPayments.length === 0 && (
                <tr>
                  <td colSpan="8">No payment records found.</td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  )
}

export default Payments