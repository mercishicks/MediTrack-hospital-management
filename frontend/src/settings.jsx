import React, { useState } from 'react';
import './settings.css';

// ==========================================
// SETTINGS COMPONENT
// ==========================================

function Settings() {

  // ==========================================
  // DEFAULT SETTINGS
  // ==========================================

  const defaultHospital = {
    name: 'MediTrack Hospital',
    email: 'info@meditrack.com',
    phone: '+254 700 000 000',
    address: 'Nairobi, Kenya',
    website: 'www.meditrack.com'
  };

  const defaultProfile = {
    name: 'Administrator',
    email: 'admin@meditrack.com',
    role: 'System Administrator'
  };

  const defaultNotifications = {
    appointments: true,
    payments: true,
    registrations: true,
    reports: false
  };

  // ==========================================
  // LOAD SAVED SETTINGS
  // ==========================================

  const loadSettings = (key, defaults) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch (error) {
      console.error('Error loading settings:', error);
      return defaults;
    }
  };

  const [hospital, setHospital] = useState(() =>
    loadSettings('meditrack_hospital', defaultHospital)
  );

  const [profile, setProfile] = useState(() =>
    loadSettings('meditrack_profile', defaultProfile)
  );

  const [notifications, setNotifications] = useState(() =>
    loadSettings('meditrack_notifications', defaultNotifications)
  );

  const [activeTab, setActiveTab] = useState('hospital');

  const [message, setMessage] = useState('');

  // ==========================================
  // HANDLE HOSPITAL INFORMATION
  // ==========================================

  const handleHospitalChange = (e) => {
    setHospital({
      ...hospital,
      [e.target.name]: e.target.value
    });
  };

  // ==========================================
  // HANDLE PROFILE INFORMATION
  // ==========================================

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  // ==========================================
  // HANDLE NOTIFICATIONS
  // ==========================================

  const handleNotificationChange = (e) => {
    setNotifications({
      ...notifications,
      [e.target.name]: e.target.checked
    });
  };

  // ==========================================
  // SAVE SETTINGS
  // ==========================================

  const handleSave = (e) => {
    e.preventDefault();

    try {

      localStorage.setItem(
        'meditrack_hospital',
        JSON.stringify(hospital)
      );

      localStorage.setItem(
        'meditrack_profile',
        JSON.stringify(profile)
      );

      localStorage.setItem(
        'meditrack_notifications',
        JSON.stringify(notifications)
      );

      setMessage('Settings saved successfully!');

      setTimeout(() => {
        setMessage('');
      }, 3000);

    } catch (error) {

      console.error('Saving error:', error);
      setMessage('Unable to save settings. Please try again.');

    }
  };

  // ==========================================
  // SECURITY PLACEHOLDER
  // ==========================================

  const handleSecuritySubmit = (e) => {
    e.preventDefault();

    setMessage(
      'Password management is not connected yet.'
    );

    setTimeout(() => {
      setMessage('');
    }, 3000);
  };

  // ==========================================
  // MAIN SETTINGS INTERFACE
  // ==========================================

  return (

    <div className="settings-container">

      {/* HEADER */}

      <div className="settings-header">

        <div>
          <h1>Settings</h1>
          <p>Manage your hospital system preferences and account.</p>
        </div>

      </div>

      {/* SETTINGS LAYOUT */}

      <div className="settings-layout">

        {/* SETTINGS SIDEBAR */}

        <div className="settings-sidebar">

          <h3>Settings Menu</h3>

          <button
            type="button"
            className={
              activeTab === 'hospital'
                ? 'settings-nav active'
                : 'settings-nav'
            }
            onClick={() => setActiveTab('hospital')}
          >
            🏥 Hospital Information
          </button>

          <button
            type="button"
            className={
              activeTab === 'profile'
                ? 'settings-nav active'
                : 'settings-nav'
            }
            onClick={() => setActiveTab('profile')}
          >
            👤 Account Profile
          </button>

          <button
            type="button"
            className={
              activeTab === 'notifications'
                ? 'settings-nav active'
                : 'settings-nav'
            }
            onClick={() => setActiveTab('notifications')}
          >
            🔔 Notifications
          </button>

          <button
            type="button"
            className={
              activeTab === 'security'
                ? 'settings-nav active'
                : 'settings-nav'
            }
            onClick={() => setActiveTab('security')}
          >
            🔒 Security
          </button>

          <button
            type="button"
            className={
              activeTab === 'system'
                ? 'settings-nav active'
                : 'settings-nav'
            }
            onClick={() => setActiveTab('system')}
          >
            ⚙️ System Preferences
          </button>

        </div>

        {/* SETTINGS CONTENT */}

        <div className="settings-content">

          {message && (
            <div className="settings-success">
              ✓ {message}
            </div>
          )}

          {/* ==================================
              HOSPITAL INFORMATION
          ================================== */}

          {activeTab === 'hospital' && (

            <form onSubmit={handleSave}>

              <div className="settings-section-header">
                <h2>Hospital Information</h2>
                <p>Manage your hospital's basic information.</p>
              </div>

              <div className="settings-form-grid">

                <div className="settings-input-group">
                  <label>Hospital Name</label>

                  <input
                    type="text"
                    name="name"
                    value={hospital.name}
                    onChange={handleHospitalChange}
                    required
                  />
                </div>

                <div className="settings-input-group">
                  <label>Email Address</label>

                  <input
                    type="email"
                    name="email"
                    value={hospital.email}
                    onChange={handleHospitalChange}
                    required
                  />
                </div>

                <div className="settings-input-group">
                  <label>Phone Number</label>

                  <input
                    type="text"
                    name="phone"
                    value={hospital.phone}
                    onChange={handleHospitalChange}
                    required
                  />
                </div>

                <div className="settings-input-group">
                  <label>Hospital Address</label>

                  <input
                    type="text"
                    name="address"
                    value={hospital.address}
                    onChange={handleHospitalChange}
                    required
                  />
                </div>

                <div className="settings-input-group">
                  <label>Website</label>

                  <input
                    type="text"
                    name="website"
                    value={hospital.website}
                    onChange={handleHospitalChange}
                  />
                </div>

              </div>

              <button
                type="submit"
                className="settings-save-btn"
              >
                Save Changes
              </button>

            </form>

          )}

          {/* ==================================
              ACCOUNT PROFILE
          ================================== */}

          {activeTab === 'profile' && (

            <form onSubmit={handleSave}>

              <div className="settings-section-header">
                <h2>Account Profile</h2>
                <p>Manage administrator account information.</p>
              </div>

              <div className="settings-form-grid">

                <div className="settings-input-group">
                  <label>Full Name</label>

                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    required
                  />
                </div>

                <div className="settings-input-group">
                  <label>Email Address</label>

                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    required
                  />
                </div>

                <div className="settings-input-group">
                  <label>Account Role</label>

                  <input
                    type="text"
                    value={profile.role}
                    readOnly
                  />
                </div>

              </div>

              <button
                type="submit"
                className="settings-save-btn"
              >
                Update Profile
              </button>

            </form>

          )}

          {/* ==================================
              NOTIFICATION SETTINGS
          ================================== */}

          {activeTab === 'notifications' && (

            <div>

              <div className="settings-section-header">
                <h2>Notification Settings</h2>
                <p>
                  Choose which system notifications you want to receive.
                </p>
              </div>

              <div className="notification-list">

                <div className="notification-item">

                  <div>
                    <h4>Appointment Notifications</h4>
                    <p>
                      Receive alerts about new and upcoming appointments.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    name="appointments"
                    checked={notifications.appointments}
                    onChange={handleNotificationChange}
                  />

                </div>

                <div className="notification-item">

                  <div>
                    <h4>Payment Notifications</h4>
                    <p>
                      Receive alerts when patient payments are recorded.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    name="payments"
                    checked={notifications.payments}
                    onChange={handleNotificationChange}
                  />

                </div>

                <div className="notification-item">

                  <div>
                    <h4>Patient Registration Notifications</h4>
                    <p>
                      Get notified when new patients are registered.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    name="registrations"
                    checked={notifications.registrations}
                    onChange={handleNotificationChange}
                  />

                </div>

                <div className="notification-item">

                  <div>
                    <h4>System Reports</h4>
                    <p>
                      Receive notifications about system reports.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    name="reports"
                    checked={notifications.reports}
                    onChange={handleNotificationChange}
                  />

                </div>

              </div>

              <button
                type="button"
                className="settings-save-btn"
                onClick={handleSave}
              >
                Save Preferences
              </button>

            </div>

          )}

          {/* ==================================
              SECURITY SETTINGS
          ================================== */}

          {activeTab === 'security' && (

            <form onSubmit={handleSecuritySubmit}>

              <div className="settings-section-header">
                <h2>Security Settings</h2>
                <p>
                  Manage your account password and security.
                </p>
              </div>

              <div className="settings-form-grid">

                <div className="settings-input-group">
                  <label>Current Password</label>

                  <input
                    type="password"
                    placeholder="Enter current password"
                    required
                  />
                </div>

                <div className="settings-input-group">
                  <label>New Password</label>

                  <input
                    type="password"
                    placeholder="Enter new password"
                    minLength="8"
                    required
                  />
                </div>

                <div className="settings-input-group">
                  <label>Confirm New Password</label>

                  <input
                    type="password"
                    placeholder="Confirm new password"
                    minLength="8"
                    required
                  />
                </div>

              </div>

              <button
                type="submit"
                className="settings-save-btn"
              >
                Update Password
              </button>

            </form>

          )}

          {/* ==================================
              SYSTEM PREFERENCES
          ================================== */}

          {activeTab === 'system' && (

            <div>

              <div className="settings-section-header">
                <h2>System Preferences</h2>
                <p>
                  General information about your MediTrack system.
                </p>
              </div>

              <div className="system-info">

                <div className="system-info-item">
                  <span>Application Name</span>
                  <strong>MediTrack</strong>
                </div>

                <div className="system-info-item">
                  <span>Application Version</span>
                  <strong>1.0.0</strong>
                </div>

                <div className="system-info-item">
                  <span>System Status</span>
                  <strong className="system-online">
                    Online
                  </strong>
                </div>

                <div className="system-info-item">
                  <span>Currency</span>
                  <strong>Kenyan Shilling (KES)</strong>
                </div>

                <div className="system-info-item">
                  <span>Country</span>
                  <strong>Kenya</strong>
                </div>

              </div>

            </div>

          )}

        </div>

      </div>

    </div>

  );

}

export default Settings;