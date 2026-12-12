import React, { useState, useEffect } from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
  useNavigate,
  useLocation
} from 'react-router-dom';

import api from './services/api';

import Patients from './patients';
import Doctors from './doctors';
import Appointments from './appointments';
import Payments from './payments';
import Settings from './settings';

import './App.css';


// ==========================================
// LOGIN COMPONENT
// ==========================================

function Login({ onLogin }) {

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e) => {

    e.preventDefault();

    setError('');
    setLoading(true);

    try {

      const response = await api.post('login/', {
        username,
        password
      });

      const token = response.data.token;

      if (!token) {
        throw new Error('Authentication token was not received.');
      }

      localStorage.setItem('meditrack_token', token);

      api.defaults.headers.common.Authorization = `Token ${token}`;

      onLogin(token);

      const destination = location.state?.from?.pathname || '/';

      navigate(destination, { replace: true });

    } catch (err) {

      console.error('Login error:', err);

      setError(
        err.response?.status === 400
          ? 'Invalid username or password.'
          : 'Unable to log in. Please check your connection and try again.'
      );

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="login-page">

      <div className="login-card">

        <div className="login-logo">
          <h1>MediTrack</h1>
          <p>Hospital Management System</p>
        </div>

        <h2>Welcome Back</h2>

        <p className="login-subtitle">
          Sign in to access your dashboard.
        </p>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>

          <label>Username</label>

          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>

            {loading ? 'Signing in...' : 'Login'}

          </button>

        </form>

        <p className="login-footer">
          MediTrack Hospital Management
        </p>

      </div>

    </div>

  );

}


// ==========================================
// DASHBOARD COMPONENT
// ==========================================

function Dashboard() {

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {

    const fetchDashboardData = async () => {

      try {

        setLoading(true);
        setError('');

        const [
          patientsRes,
          doctorsRes,
          appointmentsRes,
          paymentsRes
        ] = await Promise.all([
          api.get('patients/'),
          api.get('doctors/'),
          api.get('appointments/'),
          api.get('payments/')
        ]);

        const getResults = (data) =>
          Array.isArray(data) ? data : data.results || [];

        setPatients(getResults(patientsRes.data));
        setDoctors(getResults(doctorsRes.data));
        setAppointments(getResults(appointmentsRes.data));
        setPayments(getResults(paymentsRes.data));

      } catch (err) {

        console.error('Dashboard error:', err);
        setError('Unable to load dashboard statistics.');

      } finally {

        setLoading(false);

      }

    };

    fetchDashboardData();

  }, []);

  const paidPayments = payments.filter(
    payment => payment.status === 'Paid'
  );

  const totalRevenue = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount),
    0
  );

  const recentPatients = [...patients]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  return (

    <div className="dashboard-content">

      <div className="topbar">

        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your hospital overview.</p>
        </div>

        <div className="profile">
          <div className="avatar">A</div>
          <span>Administrator</span>
        </div>

      </div>

      {error && <p className="payment-error">{error}</p>}

      <div className="stats">

        <div className="stat-card">
          <h3>Total Patients</h3>
          <h2>{loading ? '...' : patients.length}</h2>
          <p>Registered patients</p>
        </div>

        <div className="stat-card">
          <h3>Total Doctors</h3>
          <h2>{loading ? '...' : doctors.length}</h2>
          <p>Registered doctors</p>
        </div>

        <div className="stat-card">
          <h3>Appointments</h3>
          <h2>{loading ? '...' : appointments.length}</h2>
          <p>Recorded appointments</p>
        </div>

        <div className="stat-card">
          <h3>Total Revenue</h3>
          <h2>
            {loading
              ? '...'
              : `Ksh ${totalRevenue.toLocaleString()}`}
          </h2>
          <p>Revenue from paid payments</p>
        </div>

      </div>

      <div className="table-section">

        <div className="section-header">
          <h2>Recent Patients</h2>
          <NavLink to="/patients">View All</NavLink>
        </div>

        <div className="dashboard-table-wrapper">

          <table>

            <thead>
              <tr>
                <th>Patient ID</th>
                <th>Patient Name</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td colSpan="3">Loading patients...</td>
                </tr>

              ) : recentPatients.length > 0 ? (

                recentPatients.map(patient => (

                  <tr key={patient.id}>

                    <td>{patient.patient_id}</td>

                    <td>
                      {patient.first_name} {patient.last_name}
                    </td>

                    <td>
                      <span className="status active">Registered</span>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="3">No patients registered yet.</td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>

  );

}


// ==========================================
// PROTECTED ROUTE
// ==========================================

function ProtectedRoute({ isAuthenticated, children }) {

  const location = useLocation();

  if (!isAuthenticated) {

    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );

  }

  return children;

}


// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {

  const [token, setToken] = useState(() => {

    const savedToken = localStorage.getItem('meditrack_token');

    if (savedToken) {

      api.defaults.headers.common.Authorization =
        `Token ${savedToken}`;

    }

    return savedToken;

  });


  const handleLogout = () => {

    localStorage.removeItem('meditrack_token');

    delete api.defaults.headers.common.Authorization;

    setToken(null);

  };


  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/login"
          element={
            token
              ? <Navigate to="/" replace />
              : <Login onLogin={setToken} />
          }
        />

        <Route
          path="/*"
          element={

            <ProtectedRoute isAuthenticated={!!token}>

              <div className="dashboard">

                <aside className="sidebar">

                  <div className="logo">
                    <h2>MediTrack</h2>
                    <p>Hospital Management</p>
                  </div>

                  <p className="menu-title">MAIN MENU</p>

                  <nav>

                    <NavLink to="/" end className="nav-link">
                      <span>📊</span>
                      Dashboard
                    </NavLink>

                    <NavLink to="/patients" className="nav-link">
                      <span>👥</span>
                      Patients
                    </NavLink>

                    <NavLink to="/doctors" className="nav-link">
                      <span>👨‍⚕️</span>
                      Doctors
                    </NavLink>

                    <NavLink to="/appointments" className="nav-link">
                      <span>📅</span>
                      Appointments
                    </NavLink>

                    <NavLink to="/payments" className="nav-link">
                      <span>💳</span>
                      Payments
                    </NavLink>

                  </nav>

                  <div className="sidebar-bottom">

                    <NavLink to="/settings" className="nav-link">
                      <span>⚙️</span>
                      Settings
                    </NavLink>

                    <button
                      type="button"
                      className="nav-link logout-button"
                      onClick={handleLogout}
                    >
                      <span>🚪</span>
                      Logout
                    </button>

                  </div>

                </aside>

                <main className="main-content">

                  <Routes>

                    <Route path="/" element={<Dashboard />} />

                    <Route path="/patients" element={<Patients />} />

                    <Route path="/doctors" element={<Doctors />} />

                    <Route path="/appointments" element={<Appointments />} />

                    <Route path="/payments" element={<Payments />} />

                    <Route path="/settings" element={<Settings />} />

                    <Route
                      path="*"
                      element={<h1>404 - Page Not Found</h1>}
                    />

                  </Routes>

                </main>

              </div>

            </ProtectedRoute>

          }
        />

      </Routes>

    </BrowserRouter>

  );

}

export default App;